import { Router } from "express";

import {
  createConversation,
  getConversations,
} from "../controllers/conversation.controller.js";

import { protectRoute } from "../middleware/auth.middleware.js";

const router = Router();

router.use(protectRoute);

router.post("/", createConversation);
router.get("/", getConversations);

export default router;