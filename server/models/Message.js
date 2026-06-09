import mongoose from "mongoose";

const messageSchema = new mongoose.Schema(
  {
    sender: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    project: { type: mongoose.Schema.Types.ObjectId, ref: "Project", required: true },
    content: { type: String, required: true, trim: true, maxlength: 1500 }
  },
  { timestamps: true }
);

export const Message = mongoose.model("Message", messageSchema);
