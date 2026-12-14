import { Request, Response } from "express";
import mongoose from "mongoose";
import Conversation from "../models/conversation.model.js";
import User from "../models/user.model.js";
import "../models/message.model.js";
import Message from "../models/message.model.js";

export const createConversation = async (
  req: Request,
  res: Response
) => {
  try {
    const userId = (req as Request & { userId: string }).userId;
    const { receiverId } = req.body;

    if (
      typeof receiverId !== "string" ||
      !mongoose.isValidObjectId(receiverId)
    ) {
      return res.status(400).json({
        success: false,
        message: "Valid receiver ID is required",
      });
    }

    const normalizedReceiverId = new mongoose.Types.ObjectId(
      receiverId
    ).toString();

    if (userId === normalizedReceiverId) {
      return res.status(400).json({
        success: false,
        message: "You cannot start a conversation with yourself",
      });
    }

    const receiver = await User.findById(normalizedReceiverId);

    if (!receiver) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const directKey = [userId, normalizedReceiverId]
      .sort()
      .join("_");

    const conversation = await Conversation.findOneAndUpdate(
      { directKey },
      {
        $setOnInsert: {
          members: [userId, normalizedReceiverId],
          isGroup: false,
          directKey,
        },
      },
      {
  upsert: true,
  returnDocument: "after",
  setDefaultsOnInsert: true,
}
    )
      .populate("members", "username avatar bio isOnline lastSeen")
      .populate("lastMessage");

    return res.status(200).json({
      success: true,
      conversation,
    });
  } catch (error) {
    console.error("Create conversation error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};


export const getConversations = async (
  req: Request,
  res: Response
) => {
  try {
    const userId = (
      req as Request & { userId: string }
    ).userId;

    const conversations = await Conversation.find({
      members: userId,
    })
      .populate(
        "members",
        "username avatar bio isOnline lastSeen"
      )
      .populate("lastMessage")
      .sort({ updatedAt: -1 })
      .lean();

    const conversationIds = conversations.map(
      (conversation) => conversation._id
    );

    const currentUserId = new mongoose.Types.ObjectId(
      userId
    );

    const unreadCounts = await Message.aggregate([
      {
        $match: {
          conversation: {
            $in: conversationIds,
          },
          sender: {
            $ne: currentUserId,
          },
          readBy: {
            $ne: currentUserId,
          },
        },
      },
      {
        $group: {
          _id: "$conversation",
          count: {
            $sum: 1,
          },
        },
      },
    ]);

    const unreadMap = new Map<string, number>();

    unreadCounts.forEach((item) => {
      unreadMap.set(
        item._id.toString(),
        item.count
      );
    });

    const result = conversations.map(
      (conversation) => ({
        ...conversation,
        unreadCount:
          unreadMap.get(
            conversation._id.toString()
          ) || 0,
      })
    );

    return res.status(200).json({
      success: true,
      conversations: result,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch conversations",
    });
  }
};
