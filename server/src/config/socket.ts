import { Server } from "socket.io";
import type { Server as HTTPServer } from "node:http";
import jwt from "jsonwebtoken";
import { parseCookie } from "cookie";
import User from "../models/user.model.js";
import mongoose from "mongoose";
import Conversation from "../models/conversation.model.js";

let io: Server;

// userId -> Set of socket IDs
const onlineUsers = new Map<string, Set<string>>();

export const initializeSocket = (server: HTTPServer) => {
  io = new Server(server, {
    cors: {
      origin: process.env.CLIENT_URL,
      credentials: true,
    },

    allowRequest: (req, callback) => {
      callback(null, req.headers.origin === process.env.CLIENT_URL);
    },
  });

  // SOCKET AUTHENTICATION
  io.use(async (socket, next) => {
    try {
      const cookies = parseCookie(
        socket.handshake.headers.cookie || ""
      );

      const token = cookies.syncora_token;

      if (!token) {
        return next(new Error("Authentication required"));
      }

      const decoded = jwt.verify(
        token,
        process.env.JWT_SECRET as string
      ) as { userId: string };

      const user = await User.findById(decoded.userId);

      if (!user) {
        return next(new Error("User not found"));
      }

      socket.data.userId = user._id.toString();

      next();
    } catch (error) {
      next(new Error("Invalid or expired token"));
    }
  });

  // SOCKET CONNECTION
  io.on("connection", async (socket) => {
    const userId = socket.data.userId as string;

    console.log("User connected:", userId);
    console.log("Socket ID:", socket.id);

    socket.join(`user:${userId}`);

    const existingSockets = onlineUsers.get(userId);
    const isFirstConnection = !existingSockets?.size;

    if (!existingSockets) {
      onlineUsers.set(userId, new Set([socket.id]));
    } else {
      existingSockets.add(socket.id);
    }

    const relayTyping = async (
  conversationId: unknown,
  event: "userTyping" | "userStopTyping"
) => {
  try {
    if (
      typeof conversationId !== "string" ||
      !mongoose.isValidObjectId(conversationId)
    ) {
      return;
    }

    const conversation = await Conversation.findOne({
      _id: conversationId,
      members: userId,
    }).select("members");

    if (!conversation || !socket.connected) return;

    conversation.members.forEach((memberId) => {
      const receiverId = memberId.toString();

      if (receiverId !== userId) {
        io.to(`user:${receiverId}`).emit(event, {
          conversationId,
          userId,
        });
      }
    });
  } catch (error) {
    console.error("Typing event error:", error);
  }
};

socket.on("typing", (conversationId: unknown) => {
  void relayTyping(conversationId, "userTyping");
});

socket.on("stopTyping", (conversationId: unknown) => {
  void relayTyping(conversationId, "userStopTyping");
});

    // HANDLE DISCONNECTION
    socket.on("disconnect", async () => {
      console.log("User disconnected:", userId);

      const sockets = onlineUsers.get(userId);

      sockets?.delete(socket.id);

      if (sockets?.size === 0) {
        onlineUsers.delete(userId);

        try {
          await User.findByIdAndUpdate(userId, {
            isOnline: false,
            lastSeen: new Date(),
          });
        } catch (error) {
          console.error("Presence update failed:", error);
        }
      }

      io.emit("onlineUsers", Array.from(onlineUsers.keys()));
    });

    // UPDATE ONLINE STATUS
    if (isFirstConnection) {
      try {
        await User.findByIdAndUpdate(userId, {
          isOnline: true,
        });
      } catch (error) {
        console.error("Presence update failed:", error);
      }
    }

    // BROADCAST ONLINE USERS
    io.emit("onlineUsers", Array.from(onlineUsers.keys()));
  });

  return io;
};

export const getIO = (): Server => {
  if (!io) {
    throw new Error("Socket.io has not been initialized");
  }

  return io;
};