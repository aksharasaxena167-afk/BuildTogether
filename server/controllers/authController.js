
import bcrypt from "bcryptjs";
import crypto from "node:crypto";
import { body } from "express-validator";
import { EmailVerification } from "../models/EmailVerification.js";
import { PasswordReset } from "../models/PasswordReset.js";
import { User } from "../models/User.js";
import { AppError } from "../utils/AppError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { generateOtp, hashOtp } from "../utils/otp.js";
import { sendOtpEmail, sendPasswordResetEmail } from "../services/emailService.js";
import { signToken } from "../utils/token.js";

const authPayload = (user, statusCode, res) => {
  const token = signToken(user._id);
  const safeUser = user.toObject();
  delete safeUser.password;
  return res.status(statusCode).json({ token, user: safeUser });
};

export const registerValidation = [
  body("name").trim().isLength({ min: 2 }).withMessage("Name must be at least 2 characters").matches(/^[A-Za-z]+(?:[ '-][A-Za-z]+)*$/).withMessage("Name may contain letters, spaces, hyphens, and apostrophes only"),
  body("email").trim().isEmail().normalizeEmail().withMessage("Valid email is required"),
  body("password")
    .isLength({ min: 8 })
    .withMessage("Password must be at least 8 characters"),
  body("skills").optional().isArray().withMessage("Skills must be an array").custom((skills) => skills.every((skill) => typeof skill === "string" && skill.trim().length <= 80) && skills.join(", ").length <= 500).withMessage("Skills must be 500 characters or fewer")
];

export const loginValidation = [
  body("email").isEmail().normalizeEmail().withMessage("Valid email is required"),
  body("password").notEmpty().withMessage("Password is required")
];

export const verifyOtpValidation = [
  body("email").trim().isEmail().normalizeEmail().withMessage("Valid email is required"),
  body("otp").matches(/^\d{6}$/).withMessage("OTP must be a 6-digit code")
];

export const startRegistration = asyncHandler(async (req, res) => {
  const { name: rawName, email: rawEmail, password, skills = [] } = req.body;
  const name = rawName.trim();
  const email = rawEmail.trim().toLowerCase();
  const cleanSkills = skills.map((skill) => skill.trim()).filter(Boolean);

  const existingUser = await User.findOne({ email });

  if (existingUser) {
    throw new AppError("An account with this email already exists", 409);
  }

  const otp = generateOtp();
  const otpHash = hashOtp(otp);
  const passwordHash = await bcrypt.hash(password, 12);

  await EmailVerification.findOneAndUpdate(
    { email },
    {
      name,
      email,
      passwordHash,
      skills: cleanSkills,
      otpHash,
      expiresAt: new Date(Date.now() + 10 * 60 * 1000),
      attempts: 0
    },
    { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true }
  );

  try {
    await sendOtpEmail(email, otp);
  } catch (error) {
    console.error("Registration email delivery failed:", error.code || error.name, error.message);
    await EmailVerification.deleteOne({ email });
    throw new AppError("Unable to send verification email. Please try again.", 503);
  }

  return res.status(200).json({
    message: "Verification code sent to your email. It expires in 10 minutes."
  });
});

export const verifyRegistrationOtp = asyncHandler(async (req, res) => {
  const { email, otp } = req.body;
  const pending = await EmailVerification.findOne({ email });

  if (!pending) {
    throw new AppError(
      "No pending registration found. Please register again.",
      400
    );
  }

  if (pending.expiresAt <= new Date()) {
    await pending.deleteOne();
    throw new AppError("Verification code has expired. Please register again.", 400);
  }

  if (pending.attempts >= 5) {
    await pending.deleteOne();
    throw new AppError("Too many incorrect attempts. Please register again.", 429);
  }

  if (hashOtp(otp) !== pending.otpHash) {
    pending.attempts += 1;
    await pending.save();
    throw new AppError("Invalid verification code.", 400);
  }

  if (await User.exists({ email })) {
    await pending.deleteOne();
    throw new AppError("An account with this email already exists.", 409);
  }

  const user = new User({
    name: pending.name,
    email: pending.email,
    password: pending.passwordHash,
    skills: pending.skills
  });

  // The password was already bcrypt-hashed before being stored as pending.
  user.$locals.passwordAlreadyHashed = true;
  await user.save();

  await pending.deleteOne();

  return res.status(201).json({
    message: "Email verified and account created successfully. Please log in."
  });
});

export const resendRegistrationOtp = asyncHandler(async (req, res) => {
  const { email } = req.body;
  const pending = await EmailVerification.findOne({ email });
  if (!pending) throw new AppError("No pending registration found. Please register again.", 400);
  const otp = generateOtp();
  pending.otpHash = hashOtp(otp);
  pending.expiresAt = new Date(Date.now() + 10 * 60 * 1000);
  pending.attempts = 0;
  await pending.save();
  try { await sendOtpEmail(email, otp); } catch (error) { console.error("Registration resend email delivery failed:", error.code || error.name, error.message); throw new AppError("Unable to send verification email. Please try again.", 503); }
  return res.json({ message: "A new verification code was sent." });
});

export const passwordResetRequestValidation = [body("email").trim().isEmail().normalizeEmail().withMessage("Valid email is required")];
export const passwordResetVerifyValidation = [
  body("email").trim().isEmail().normalizeEmail().withMessage("Valid email is required"),
  body("otp").matches(/^\d{6}$/).withMessage("OTP must be a 6-digit code")
];
export const passwordResetValidation = [
  body("resetToken").isUUID().withMessage("Reset token is required"),
  body("password").isLength({ min: 8 }).withMessage("Password must be at least 8 characters")
];

export const requestPasswordReset = asyncHandler(async (req, res) => {
  const { email } = req.body;
  const user = await User.findOne({ email });
  if (user) {
    const otp = generateOtp();
    await PasswordReset.findOneAndUpdate({ email }, { email, otpHash: hashOtp(otp), expiresAt: new Date(Date.now() + 10 * 60 * 1000), attempts: 0, resetTokenHash: "" }, { upsert: true, setDefaultsOnInsert: true });
    try { await sendPasswordResetEmail(email, otp); } catch (error) { console.error("Password reset email delivery failed:", error.code || error.name, error.message); throw new AppError("Unable to send password reset email. Please try again.", 503); }
  }
  return res.json({ message: "If an account exists for that email, a verification code has been sent." });
});

export const verifyPasswordResetOtp = asyncHandler(async (req, res) => {
  const { email, otp } = req.body;
  const pending = await PasswordReset.findOne({ email });
  if (!pending || pending.expiresAt <= new Date()) { if (pending) await pending.deleteOne(); throw new AppError("Invalid or expired verification code.", 400); }
  if (pending.attempts >= 5) { await pending.deleteOne(); throw new AppError("Too many incorrect attempts. Request a new code.", 429); }
  if (hashOtp(otp) !== pending.otpHash) { pending.attempts += 1; await pending.save(); throw new AppError("Invalid or expired verification code.", 400); }
  const resetToken = crypto.randomUUID();
  pending.resetTokenHash = hashOtp(resetToken); pending.otpHash = "verified"; pending.expiresAt = new Date(Date.now() + 10 * 60 * 1000); await pending.save();
  return res.json({ resetToken });
});

export const resetPassword = asyncHandler(async (req, res) => {
  const { resetToken, password } = req.body;
  const pending = await PasswordReset.findOne({ resetTokenHash: hashOtp(resetToken) });
  if (!pending || pending.expiresAt <= new Date() || pending.otpHash !== "verified") throw new AppError("Invalid or expired reset session.", 400);
  const user = await User.findOne({ email: pending.email }).select("+password");
  if (!user) throw new AppError("Invalid or expired reset session.", 400);
  user.password = password; await user.save(); await pending.deleteOne();
  return res.json({ message: "Password updated successfully. Please log in." });
});

// Kept for compatibility, but the /register route must use startRegistration.
export const register = asyncHandler(async (req, res) => {
  const { name, email, password, skills = [] } = req.body;
  const user = await User.create({ name, email, password, skills });
  return authPayload(user, 201, res);
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email }).select("+password");

  if (!user || !(await user.comparePassword(password))) {
    throw new AppError("Invalid email or password", 401);
  }

  return authPayload(user, 200, res);
});

export const me = asyncHandler(async (req, res) => {
  res.json({ user: req.user });
});
