import { Request, Response } from "express";
import User from "../models/user.model.js";

export const searchUsers = async (req: Request, res: Response) => {
  try {
    const userId = (req as Request & { userId: string }).userId;
    const search = req.query.search;

    if (typeof search !== "string" || !search.trim()) {
      return res.status(200).json({
        success: true,
        users: [],
      });
    }

    const query = search.trim().slice(0, 100);
    const escapedQuery = query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

    const users = await User.find({
      _id: { $ne: userId },
      $or: [
        { username: { $regex: escapedQuery, $options: "i" } },
        { email: { $regex: escapedQuery, $options: "i" } },
      ],
    })
      .select("username avatar bio isOnline lastSeen")
      .limit(20);

    return res.status(200).json({
      success: true,
      users,
    });
  } catch (error) {
    console.error("Search users error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};