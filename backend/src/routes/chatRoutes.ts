
import { Router } from "express";
import {
  createConversation,
  getConversations,
  getMessages,
  sendMessage,
} from "../controllers/chatController";
import { authenticate } from "../middleware/authMiddleware";

const router = Router();

router.use(authenticate);

router.post("/conversation", createConversation);
router.get("/conversations", getConversations);
router.get("/:conversationId/messages", getMessages);
router.post("/:conversationId/messages", sendMessage);

export default router;
