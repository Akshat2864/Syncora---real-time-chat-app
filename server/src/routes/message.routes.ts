import { Router } from "express";

import {
  sendMessage,
  getMessages,
} from "../controllers/message.controller.js";

import { protectRoute } from "../middleware/auth.middleware.js";

const router = Router();

router.use(protectRoute);

router.post("/:conversationId", sendMessage);
router.get("/:conversationId", getMessages);

export default router;