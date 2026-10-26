import mongoose from "mongoose";

const conversationSchema = new mongoose.Schema({
  key: { type: String, required: true, unique: true },
  participants: [{ type: mongoose.Schema.Types.ObjectId, ref: "User", required: true }],
  lastMessage: { type: String, default: "" },
  lastMessageAt: { type: Date },
  unreadCounts: { type: Map, of: Number, default: {} }
}, { timestamps: true });

conversationSchema.index({ participants: 1 });
export const Conversation = mongoose.model("Conversation", conversationSchema);
