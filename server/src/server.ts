
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import dotenv from "dotenv";
import { createServer } from "node:http";

import connectDB from "./config/db.js";

import { initializeSocket } from "./config/socket.js";

import authRoutes from "./routes/auth.routes.js";
import userRoutes from "./routes/user.routes.js";
import conversationRoutes from "./routes/conversation.routes.js";
import messageRoutes from "./routes/message.routes.js";

dotenv.config();

const app = express();

const httpServer = createServer(app);

app.use(
  cors({
    origin: process.env.CLIENT_URL,
    credentials: true,
  })
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/conversations", conversationRoutes);
app.use("/api/messages", messageRoutes);

app.get("/", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "Welcome to Syncora API",
  });
});

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB();

  initializeSocket(httpServer);

  httpServer.listen(PORT, () => {
    console.log(`Syncora server running on port ${PORT}`);
    console.log("Socket.io server initialized");
  });
};

startServer();
