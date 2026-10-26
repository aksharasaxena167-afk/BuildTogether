import mongoose from "mongoose";

const connectionRequestSchema = new mongoose.Schema({
  requester: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  recipient: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  status: { type: String, enum: ["Pending", "Accepted", "Rejected"], default: "Pending" }
}, { timestamps: true });

connectionRequestSchema.index({ requester: 1, recipient: 1 }, { unique: true });
export const ConnectionRequest = mongoose.model("ConnectionRequest", connectionRequestSchema);
