import express from "express";
import {
  getMyProfile,
  getTeammateRecommendations,
  getUserById,
  updateMyProfile,
  updateProfileValidation
} from "../controllers/userController.js";
import { protect } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";

const router = express.Router();

router.use(protect);
router.get("/me", getMyProfile);
router.put("/me", updateProfileValidation, validate, updateMyProfile);
router.get("/recommendations/teammates", getTeammateRecommendations);
router.get("/:id", getUserById);

export default router;
