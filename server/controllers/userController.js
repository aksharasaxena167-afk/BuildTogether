import { body } from "express-validator";
import { User } from "../models/User.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { AppError } from "../utils/AppError.js";
import { recommendTeammatesForUser } from "../services/matchingService.js";

export const updateProfileValidation = [
  body("name").optional().trim().isLength({ min: 2 }),
  body("bio").optional().isLength({ max: 500 }),
  body("skills").optional().isArray(),
  body("github").optional().isString(),
  body("linkedin").optional().isString(),
  body("avatar").optional().isString()
];

export const getMyProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id)
    .populate("createdProjects", "title status techStack activityScore")
    .populate("joinedProjects", "title status techStack activityScore");
  res.json({ user });
});

export const updateMyProfile = asyncHandler(async (req, res) => {
  const allowed = ["name", "avatar", "bio", "skills", "github", "linkedin"];
  const updates = Object.fromEntries(Object.entries(req.body).filter(([key]) => allowed.includes(key)));
  const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true, runValidators: true });
  res.json({ user });
});

export const getUserById = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id)
    .select("-password")
    .populate("createdProjects", "title status techStack")
    .populate("joinedProjects", "title status techStack");

  if (!user) throw new AppError("User not found", 404);
  res.json({ user });
});

export const getTeammateRecommendations = asyncHandler(async (req, res) => {
  const teammates = await recommendTeammatesForUser(req.user);
  res.json({ teammates });
});
