import mongoose from "mongoose";

const commentSchema = new mongoose.Schema(
  {
    author: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    content: { type: String, required: true, trim: true, maxlength: 1000 }
  },
  { timestamps: true }
);

const communityPostSchema = new mongoose.Schema(
  {
    author: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    type: { type: String, enum: ["project_announcement", "progress_update", "collaboration_request", "question"], required: true },
    content: { type: String, required: true, trim: true, maxlength: 2000 },
    project: { type: mongoose.Schema.Types.ObjectId, ref: "Project" },
    imageUrl: { type: String, default: "", maxlength: 500 },
    images: [{ url: { type: String, required: true }, name: String, size: Number, mimeType: String }],
    likes: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    comments: [commentSchema]
  },
  { timestamps: true }
);

communityPostSchema.index({ createdAt: -1 });
communityPostSchema.index({ author: 1, createdAt: -1 });

export const CommunityPost = mongoose.model("CommunityPost", communityPostSchema);
