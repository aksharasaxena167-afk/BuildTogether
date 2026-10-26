import mongoose from "mongoose";

const passwordResetSchema = new mongoose.Schema({
  email: { type: String, required: true, lowercase: true, trim: true, unique: true },
  otpHash: { type: String, required: true },
  resetTokenHash: { type: String, default: "" },
  attempts: { type: Number, default: 0 },
  expiresAt: { type: Date, required: true, expires: 0 }
}, { timestamps: true });

export const PasswordReset = mongoose.model("PasswordReset", passwordResetSchema);
