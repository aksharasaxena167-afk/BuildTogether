import mongoose from "mongoose";

const notificationSchema = new mongoose.Schema(
  {
    recipient: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    type: {
      type: String,
      enum: ["invite", "application", "task", "announcement", "system"],
      required: true
    },
    message: { type: String, required: true },
    read: { type: Boolean, default: false },
    project: { type: mongoose.Schema.Types.ObjectId, ref: "Project" }
  },
  { timestamps: true }
);

export const Notification = mongoose.model("Notification", notificationSchema);
