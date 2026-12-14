import { Router } from "express";

import {
  sendMessage,
  getMessages,
  markAsRead,
} from "../controllers/message.controller.js";

import { protectRoute } from "../middleware/auth.middleware.js";

const router = Router();

router.use(protectRoute);

router.post("/:conversationId", sendMessage);
router.get("/:conversationId", getMessages);
router.patch("/:conversationId/read", markAsRead)

export default router;