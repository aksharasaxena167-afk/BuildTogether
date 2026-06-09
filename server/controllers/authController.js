import { body } from "express-validator";
import { User } from "../models/User.js";
import { AppError } from "../utils/AppError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { signToken } from "../utils/token.js";

const authPayload = (user, statusCode, res) => {
  const token = signToken(user._id);
  const safeUser = user.toObject();
  delete safeUser.password;
  return res.status(statusCode).json({ token, user: safeUser });
};

export const registerValidation = [
  body("name").trim().isLength({ min: 2 }).withMessage("Name is required"),
  body("email").isEmail().normalizeEmail().withMessage("Valid email is required"),
  body("password").isLength({ min: 8 }).withMessage("Password must be at least 8 characters"),
  body("skills").optional().isArray().withMessage("Skills must be an array")
];

export const loginValidation = [
  body("email").isEmail().normalizeEmail().withMessage("Valid email is required"),
  body("password").notEmpty().withMessage("Password is required")
];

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
