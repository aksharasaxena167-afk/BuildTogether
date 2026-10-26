
import mongoose from "mongoose";

const emailVerificationSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true
    },
    passwordHash: {
      type: String,
      required: true
    },
    skills: {
      type: [String],
      default: []
    },
    otpHash: {
      type: String,
      required: true
    },
    
    attempts: {
     type: Number,
    default: 0
  },

    expiresAt: {
      type: Date,
      required: true,
      expires: 0
    }
  },
  { timestamps: true }
);

emailVerificationSchema.index({ email: 1 }, { unique: true });

export const EmailVerification = mongoose.model(
  "EmailVerification",
  emailVerificationSchema
);
