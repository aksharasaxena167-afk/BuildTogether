import mongoose from "mongoose";

const memberSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    role: { type: String, default: "Contributor" },
    joinedAt: { type: Date, default: Date.now }
  },
  { _id: false }
);

const projectSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, minlength: 3, maxlength: 120 },
    description: { type: String, required: true, minlength: 20, maxlength: 2000 },
    category: { type: String, required: true, trim: true },
    techStack: [{ type: String, trim: true }],
    requiredRoles: [{ type: String, trim: true }],
    coverImage: { type: String, default: "", maxlength: 500 },
    difficulty: { type: String, enum: ["Beginner", "Intermediate", "Advanced"], default: "Intermediate" },
    status: { type: String, enum: ["Recruiting", "Building", "Launched", "Paused"], default: "Recruiting" },
    members: [memberSchema],
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    deadlines: {
      kickoff: Date,
      milestone: Date,
      launch: Date
    },
    activityScore: { type: Number, default: 0 },
    announcement: { type: String, default: "" },
    files: [
      {
        name: String,
        url: String,
        addedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
        createdAt: { type: Date, default: Date.now }
      }
    ]
  },
  { timestamps: true }
);

projectSchema.index({ title: "text", description: "text", category: "text", techStack: "text" });

export const Project = mongoose.model("Project", projectSchema);
