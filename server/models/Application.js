import mongoose from "mongoose";

const applicationSchema = new mongoose.Schema(
  {
    applicant: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    project: { type: mongoose.Schema.Types.ObjectId, ref: "Project", required: true },
    role: { type: String, required: true, trim: true },
    note: { type: String, default: "", maxlength: 500 },
    status: { type: String, enum: ["Pending", "Accepted", "Rejected"], default: "Pending" }
  },
  { timestamps: true }
);

applicationSchema.index({ applicant: 1, project: 1 }, { unique: true });

export const Application = mongoose.model("Application", applicationSchema);
