import { Request, Response } from "express";
import mongoose from "mongoose";
import Message from "../models/message.model.js";
import Conversation from "../models/conversation.model.js";
import { getIO } from "../config/socket.js";

export const sendMessage = async (req: Request, res: Response) => {
  try {
    const userId = (req as Request & { userId: string }).userId;
    const { conversationId } = req.params;
    const { text } = req.body;

    if (
      typeof conversationId !== "string" ||
      !mongoose.isValidObjectId(conversationId)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid conversation ID",
      });
    }

    if (typeof text !== "string" || !text.trim() || text.trim().length > 5000) {
      return res.status(400).json({
        success: false,
        message: "Message must contain 1 to 5000 characters",
      });
    }

    const conversation = await Conversation.findOne({
      _id: conversationId,
      members: userId,
    });

    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: "Conversation not found",
      });
    }

    const message = await Message.create({
      conversation: conversationId,
      sender: userId,
      text: text.trim(),
      readBy: [userId],
    });

    await Conversation.findByIdAndUpdate(conversationId, {
      lastMessage: message._id,
    });

    await message.populate("sender", "username avatar");

    // REAL-TIME MESSAGE DELIVERY
const io = getIO();

conversation.members.forEach((memberId) => {
  io.to(`user:${memberId.toString()}`).emit(
    "newMessage",
    message
  );
});

    return res.status(201).json({
      success: true,
      message,
    });
  } catch (error) {
    console.error("Send message error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

export const getMessages = async (req: Request, res: Response) => {
  try {
    const userId = (req as Request & { userId: string }).userId;
    const { conversationId } = req.params;

    if (typeof conversationId !== "string" || !mongoose.isValidObjectId(conversationId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid conversation ID",
      });
    }

    const conversation = await Conversation.findOne({
      _id: conversationId,
      members: userId,
    });

    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: "Conversation not found",
      });
    }

    const page = Number(req.query.page ?? 1);
    const limit = Number(req.query.limit ?? 30);

    if (
      !Number.isSafeInteger(page) ||
      !Number.isSafeInteger(limit) ||
      page < 1 ||
      limit < 1 ||
      limit > 100
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid pagination parameters",
      });
    }

    const skip = (page - 1) * limit;

    const messages = await Message.find({
      conversation: conversationId,
    })
      .populate("sender", "username avatar")
      .sort({ createdAt: -1, _id: -1 })
      .skip(skip)
      .limit(limit + 1);

    const hasMore = messages.length > limit;

    if (hasMore) {
      messages.pop();
    }

    return res.status(200).json({
      success: true,
      messages: messages.reverse(),
      pagination: {
        page,
        limit,
        hasMore,
      },
    });
  } catch (error) {
    console.error("Get messages error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};


export const markAsRead = async (
  req: Request,
  res: Response
) => {
  try {
    const userId = (
      req as Request & { userId: string }
    ).userId;

    const { conversationId } = req.params;
    const { messageIds } = req.body;

    if (
      typeof conversationId !== "string" ||
      !mongoose.isValidObjectId(conversationId)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid conversation ID",
      });
    }

    if (
      !Array.isArray(messageIds) ||
      messageIds.length === 0 ||
      messageIds.length > 100 ||
      !messageIds.every(
        (id) =>
          typeof id === "string" &&
          mongoose.isValidObjectId(id)
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid message IDs",
      });
    }

    // VERIFY MEMBERSHIP
    const conversation = await Conversation.findOne({
      _id: conversationId,
      members: userId,
    });

    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: "Conversation not found",
      });
    }

    // FIND UNREAD MESSAGES
    const unreadMessages = await Message.find({
      _id: { $in: messageIds },
      conversation: conversationId,
      sender: { $ne: userId },
      readBy: { $ne: userId },
    }).select("_id");

    const readMessageIds = unreadMessages.map(
      (message) => message._id
    );

    if (readMessageIds.length > 0) {
      await Message.updateMany(
        {
          _id: { $in: readMessageIds },
          conversation: conversationId,
        },
        {
          $addToSet: {
            readBy: userId,
          },
        }
      );

      // NOTIFY CONVERSATION MEMBERS
      const io = getIO();

      conversation.members.forEach((memberId) => {
        io.to(`user:${memberId.toString()}`).emit(
          "messagesRead",
          {
            conversationId,
            userId,
            messageIds: readMessageIds.map(
              (id) => id.toString()
            ),
          }
        );
      });
    }

    return res.status(200).json({
      success: true,
      message: "Messages marked as read",
    });
  } catch (error) {
    console.error("Mark as read error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to mark messages as read",
    });
  }
};

