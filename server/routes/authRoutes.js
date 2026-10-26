
import express from "express";
import { body } from "express-validator";
import rateLimit from "express-rate-limit";
import {
  login,
  loginValidation,
  me,
  passwordResetRequestValidation,
  passwordResetValidation,
  passwordResetVerifyValidation,
  requestPasswordReset,
  registerValidation,
  resendRegistrationOtp,
  startRegistration,
  verifyOtpValidation,
  verifyPasswordResetOtp,
  resetPassword,
  verifyRegistrationOtp
} from "../controllers/authController.js";
import { protect } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";

const router = express.Router();
const otpResendLimiter = rateLimit({ windowMs: 10 * 60 * 1000, max: 3, standardHeaders: true, legacyHeaders: false, message: { message: "Too many code requests. Please try again later." } });
const passwordResetLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 5, standardHeaders: true, legacyHeaders: false, message: { message: "Too many password reset requests. Please try again later." } });

router.post("/register", registerValidation, validate, startRegistration);
router.post("/verify-otp", verifyOtpValidation, validate, verifyRegistrationOtp);
router.post("/resend-otp", otpResendLimiter, [body("email").trim().isEmail().normalizeEmail().withMessage("Valid email is required")], validate, resendRegistrationOtp);
router.post("/forgot-password", passwordResetLimiter, passwordResetRequestValidation, validate, requestPasswordReset);
router.post("/forgot-password/verify", passwordResetVerifyValidation, validate, verifyPasswordResetOtp);
router.post("/forgot-password/reset", passwordResetValidation, validate, resetPassword);
router.post("/login", loginValidation, validate, login);
router.get("/me", protect, me);

export default router;
