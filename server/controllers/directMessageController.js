import mongoose from "mongoose";
import { Conversation } from "../models/Conversation.js";
import { DirectMessage } from "../models/DirectMessage.js";
import { User } from "../models/User.js";
import { AppError } from "../utils/AppError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { createNotification } from "../services/notificationService.js";

const assertId = (value) => { if (!mongoose.isValidObjectId(value)) throw new AppError("Invalid user or conversation id", 400); };
const conversationKey = (a, b) => [String(a), String(b)].sort().join(":");
const getConversation = async (id, userId) => { assertId(id); const conversation = await Conversation.findOne({ _id: id, participants: userId }); if (!conversation) throw new AppError("Conversation not found", 404); return conversation; };

export const createOrGetConversation = asyncHandler(async (req, res) => {
  assertId(req.params.userId);
  if (String(req.params.userId) === String(req.user._id)) throw new AppError("You cannot message yourself", 400);
  const target = await User.findById(req.params.userId).select("_id");
  if (!target) throw new AppError("User not found", 404);
  const conversation = await Conversation.findOneAndUpdate({ key: conversationKey(req.user._id, target._id) }, { $setOnInsert: { key: conversationKey(req.user._id, target._id), participants: [req.user._id, target._id] } }, { upsert: true, new: true, setDefaultsOnInsert: true }).populate("participants", "name avatar headline college company skills");
  res.json({ conversation });
});

export const listConversations = asyncHandler(async (req, res) => {
  const conversations = await Conversation.find({ participants: req.user._id }).populate("participants", "name avatar headline college company skills").sort({ lastMessageAt: -1, updatedAt: -1 });
  res.json({ conversations: conversations.map((conversation) => { const item = conversation.toObject(); item.unreadCount = Number(conversation.unreadCounts?.get(String(req.user._id)) || 0); delete item.unreadCounts; item.otherUser = item.participants.find((person) => String(person._id) !== String(req.user._id)); return item; }) });
});

export const listDirectMessages = asyncHandler(async (req, res) => {
  const conversation = await getConversation(req.params.conversationId, req.user._id);
  const messages = await DirectMessage.find({ conversation: conversation._id }).populate("sender", "name avatar").sort({ createdAt: 1 }).limit(200);
  res.json({ messages, conversation });
});

export const sendDirectMessage = asyncHandler(async (req, res) => {
  const conversation = await getConversation(req.params.conversationId, req.user._id);
  const content = String(req.body.content || "").trim();
  if (!content || content.length > 1500) throw new AppError("Message must be between 1 and 1500 characters", 422);
  const message = await DirectMessage.create({ conversation: conversation._id, sender: req.user._id, content });
  const recipient = conversation.participants.find((participant) => String(participant) !== String(req.user._id));
  conversation.lastMessage = content;
  conversation.lastMessageAt = message.createdAt;
  conversation.unreadCounts.set(String(recipient), Number(conversation.unreadCounts.get(String(recipient)) || 0) + 1);
  conversation.unreadCounts.set(String(req.user._id), 0);
  await conversation.save();
  await message.populate("sender", "name avatar");
  req.io.to(`user:${recipient}`).emit("direct:message", { message, conversationId: conversation._id });
  await createNotification({
    io: req.io,
    recipient,
    actor: req.user._id,
    conversation: conversation._id,
    type: "message",
    message: `${req.user.name} sent you a message`
  });
  res.status(201).json({ message, conversation });
});

export const markConversationRead = asyncHandler(async (req, res) => {
  const conversation = await getConversation(req.params.conversationId, req.user._id);
  conversation.unreadCounts.set(String(req.user._id), 0);
  await conversation.save();
  res.json({ ok: true });
});
