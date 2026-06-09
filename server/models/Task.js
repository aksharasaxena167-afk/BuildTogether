import mongoose from "mongoose";

const taskSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 120 },
    description: { type: String, default: "", maxlength: 1000 },
    assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    status: { type: String, enum: ["Backlog", "In Progress", "Review", "Done"], default: "Backlog" },
    project: { type: mongoose.Schema.Types.ObjectId, ref: "Project", required: true },
    deadline: Date,
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    completedAt: Date
  },
  { timestamps: true }
);

export const Task = mongoose.model("Task", taskSchema);
