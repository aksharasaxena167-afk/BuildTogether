import express from "express";
import { protect } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { commentValidation, createComment, createPost, deleteComment, deletePost, feedValidation, likePost, listComments, listPosts, postValidation, updateComment, updatePost, updatePostValidation } from "../controllers/communityController.js";
import { communityImageUpload, validateUploadedImages } from "../middleware/imageUpload.js";

const router = express.Router();
router.use(protect);
router.get("/", feedValidation, validate, listPosts);
router.post("/", communityImageUpload.array("images", 4), validateUploadedImages(20 * 1024 * 1024), postValidation, validate, createPost);
router.patch("/:id", communityImageUpload.array("images", 4), validateUploadedImages(20 * 1024 * 1024), updatePostValidation, validate, updatePost);
router.delete("/:id", deletePost);
router.post("/:id/like", likePost);
router.get("/:id/comments", listComments);
router.post("/:id/comments", commentValidation, validate, createComment);
router.patch("/:id/comments/:commentId", commentValidation, validate, updateComment);
router.delete("/:id/comments/:commentId", deleteComment);

export default router;
