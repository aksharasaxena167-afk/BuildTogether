import express from "express";
import { protect } from "../middleware/auth.js";
import { createOrGetConversation, listConversations, listDirectMessages, markConversationRead, sendDirectMessage } from "../controllers/directMessageController.js";

const router = express.Router();
router.use(protect);
router.get("/", listConversations);
router.post("/with/:userId", createOrGetConversation);
router.get("/:conversationId/messages", listDirectMessages);
router.post("/:conversationId/messages", sendDirectMessage);
router.patch("/:conversationId/read", markConversationRead);
export default router;
