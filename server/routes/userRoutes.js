import express from "express";
import multer from "multer";
import path from "node:path";
import fs from "node:fs";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import {
  getMyProfile,
  getTeammateRecommendations,
  getUserById,
  followUser,
  unfollowUser,
  uploadAvatar,
  removeAvatar,
  listConnections,
  sendConnectionRequest,
  updateConnectionRequest,
  deleteMyAccount,
  updateMyProfile,
  updateProfileValidation
} from "../controllers/userController.js";
import { protect } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";

const router = express.Router();

const avatarDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../uploads/avatars");
fs.mkdirSync(avatarDir, { recursive: true });
const avatarUpload = multer({
  storage: multer.diskStorage({ destination: avatarDir, filename: (_req, file, cb) => cb(null, `${crypto.randomUUID()}${path.extname(file.originalname).toLowerCase()}`) }),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => cb(null, ["image/jpeg", "image/png", "image/webp"].includes(file.mimetype))
});

router.use(protect);
router.get("/me", getMyProfile);
router.put("/me", updateProfileValidation, validate, updateMyProfile);
router.post("/me/avatar", avatarUpload.single("avatar"), uploadAvatar);
router.delete("/me/avatar", removeAvatar);
router.delete("/me", deleteMyAccount);
router.get("/recommendations/teammates", getTeammateRecommendations);
router.get("/connections", listConnections);
router.post("/:id/connections", sendConnectionRequest);
router.patch("/connections/:requestId", updateConnectionRequest);
router.post("/:id/follow", followUser);
router.delete("/:id/follow", unfollowUser);
router.get("/:id", getUserById);

export default router;
