import mongoose from "mongoose";

const directMessageSchema = new mongoose.Schema({
  conversation: { type: mongoose.Schema.Types.ObjectId, ref: "Conversation", required: true },
  sender: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  content: { type: String, required: true, trim: true, maxlength: 1500 }
}, { timestamps: true });

directMessageSchema.index({ conversation: 1, createdAt: -1 });
export const DirectMessage = mongoose.model("DirectMessage", directMessageSchema);
