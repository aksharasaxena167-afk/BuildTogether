import mongoose from "mongoose";

const notificationSchema = new mongoose.Schema(
  {
    recipient: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    type: {
      type: String,
      enum: ["invite", "application", "task", "announcement", "message", "connection", "system"],
      required: true
    },
    message: { type: String, required: true },
    read: { type: Boolean, default: false },
    project: { type: mongoose.Schema.Types.ObjectId, ref: "Project" },
    application: { type: mongoose.Schema.Types.ObjectId, ref: "Application" },
    actor: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    conversation: { type: mongoose.Schema.Types.ObjectId, ref: "Conversation" }
  },
  { timestamps: true }
);

// Application notifications are idempotent even if the client retries the request.
notificationSchema.index(
  { recipient: 1, type: 1, application: 1 },
  { unique: true, partialFilterExpression: { application: { $exists: true } } }
);

export const Notification = mongoose.model("Notification", notificationSchema);
