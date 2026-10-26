import { body, query } from "express-validator";
import mongoose from "mongoose";
import { CommunityPost } from "../models/CommunityPost.js";
import { Project } from "../models/Project.js";
import { User } from "../models/User.js";
import { AppError } from "../utils/AppError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { createNotification } from "../services/notificationService.js";
import { removeStoredImages, removeUploadedFiles } from "../middleware/imageUpload.js";

const postTypes = ["project_announcement", "progress_update", "collaboration_request", "question"];

export const postValidation = [
  body("type").isIn(postTypes),
  body("content").trim().isLength({ min: 1, max: 2000 }),
  body("projectId").optional({ checkFalsy: true }).isMongoId(),
  body("imageUrl").optional({ checkFalsy: true }).isString().isLength({ max: 500 })
];

export const updatePostValidation = [
  body("type").optional().isIn(postTypes),
  body("content").optional().trim().isLength({ min: 1, max: 2000 }),
  body("projectId").optional({ checkFalsy: true }).isMongoId(),
  body("removeImageUrls").optional().isArray()
];

export const commentValidation = [body("content").trim().isLength({ min: 1, max: 1000 })];
export const feedValidation = [query("feed").optional().isIn(["forYou", "following"]), query("page").optional().isInt({ min: 1 }), query("limit").optional().isInt({ min: 1, max: 30 })];

const publicUser = "name avatar headline college company location skills";
const populatePost = (query) => query
  .populate("author", publicUser)
  .populate("project", "title description category status techStack requiredRoles")
  .populate("comments.author", publicUser);

const assertProjectAccess = async (projectId, userId) => {
  if (!projectId) return null;
  const project = await Project.findById(projectId).select("owner members title");
  if (!project) throw new AppError("Project not found", 404);
  const isMember = project.owner.equals(userId) || project.members.some((member) => member.user.equals(userId));
  if (!isMember) throw new AppError("Project membership required", 403);
  return project;
};

const serializePost = (post, userId) => {
  const value = post.toObject ? post.toObject() : post;
  return { ...value, likeCount: value.likes?.length || 0, likedByMe: value.likes?.some((id) => String(id) === String(userId)) || false, commentCount: value.comments?.length || 0 };
};

export const listPosts = asyncHandler(async (req, res) => {
  const feed = req.query.feed || "forYou";
  const page = Number(req.query.page || 1);
  const limit = Number(req.query.limit || 10);
  const following = req.user.following || [];
  const filter = feed === "following"
    ? { author: { $in: following } }
    : { author: { $ne: req.user._id } };
  const [posts, total] = await Promise.all([
    populatePost(CommunityPost.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit)),
    CommunityPost.countDocuments(filter)
  ]);
  res.json({ posts: posts.map((post) => serializePost(post, req.user._id)), page, limit, hasMore: page * limit < total });
});

export const createPost = asyncHandler(async (req, res) => {
  const { type, content, projectId, imageUrl } = req.body;
  const project = await assertProjectAccess(projectId, req.user._id);
  const images = (req.files || []).map((file) => ({ url: `/uploads/community/${file.filename}`, name: file.originalname, size: file.size, mimeType: file.mimetype }));
  try {
    const post = await CommunityPost.create({ author: req.user._id, type, content: content.trim(), project: project?._id, imageUrl: imageUrl || "", images });
    const populated = await populatePost(CommunityPost.findById(post._id));
    return res.status(201).json({ post: serializePost(populated, req.user._id) });
  } catch (error) {
    await removeUploadedFiles(req.files || []);
    throw error;
  }
});

export const updatePost = asyncHandler(async (req, res) => {
  const post = await CommunityPost.findById(req.params.id);
  if (!post) throw new AppError("Post not found", 404);
  if (!post.author.equals(req.user._id)) throw new AppError("You can only edit your own posts", 403);
  if (req.body.content !== undefined) post.content = req.body.content.trim();
  if (req.body.type !== undefined && postTypes.includes(req.body.type)) post.type = req.body.type;
  if (req.body.projectId !== undefined) {
    const project = await assertProjectAccess(req.body.projectId || null, req.user._id);
    post.project = project?._id;
  }
  const removeImageUrls = Array.isArray(req.body.removeImageUrls) ? req.body.removeImageUrls : [];
  const removedUrls = post.images.filter((image) => removeImageUrls.includes(image.url)).map((image) => image.url);
  post.images = post.images.filter((image) => !removeImageUrls.includes(image.url));
  (req.files || []).forEach((file) => post.images.push({ url: `/uploads/community/${file.filename}`, name: file.originalname, size: file.size, mimeType: file.mimetype }));
  try { await post.save(); } catch (error) { await removeUploadedFiles(req.files || []); throw error; }
  await removeStoredImages(removedUrls, "community");
  const populated = await populatePost(CommunityPost.findById(post._id));
  res.json({ post: serializePost(populated, req.user._id) });
});

export const deletePost = asyncHandler(async (req, res) => {
  const post = await CommunityPost.findById(req.params.id);
  if (!post) throw new AppError("Post not found", 404);
  if (!post.author.equals(req.user._id)) throw new AppError("You can only delete your own posts", 403);
  await post.deleteOne();
  res.json({ ok: true });
});

export const likePost = asyncHandler(async (req, res) => {
  const post = await CommunityPost.findById(req.params.id);
  if (!post) throw new AppError("Post not found", 404);
  const alreadyLiked = post.likes.some((id) => id.equals(req.user._id));
  if (alreadyLiked) post.likes.pull(req.user._id);
  else post.likes.addToSet(req.user._id);
  await post.save();
  if (!alreadyLiked && !post.author.equals(req.user._id)) {
    await createNotification({ io: req.io, recipient: post.author, actor: req.user._id, type: "system", message: `${req.user.name} liked your community post` });
  }
  res.json({ liked: !alreadyLiked, likeCount: post.likes.length });
});

export const listComments = asyncHandler(async (req, res) => {
  const post = await populatePost(CommunityPost.findById(req.params.id));
  if (!post) throw new AppError("Post not found", 404);
  res.json({ comments: post.comments });
});

export const createComment = asyncHandler(async (req, res) => {
  const post = await CommunityPost.findById(req.params.id);
  if (!post) throw new AppError("Post not found", 404);
  post.comments.push({ author: req.user._id, content: req.body.content.trim() });
  await post.save();
  const populated = await populatePost(CommunityPost.findById(post._id));
  const comment = populated.comments[populated.comments.length - 1];
  if (!post.author.equals(req.user._id)) {
    await createNotification({ io: req.io, recipient: post.author, actor: req.user._id, type: "system", message: `${req.user.name} commented on your community post` });
  }
  res.status(201).json({ comment, commentCount: populated.comments.length });
});

const findComment = async (postId, commentId, userId) => {
  if (!mongoose.isValidObjectId(commentId)) throw new AppError("Invalid comment id", 400);
  const post = await CommunityPost.findById(postId);
  if (!post) throw new AppError("Post not found", 404);
  const comment = post.comments.id(commentId);
  if (!comment) throw new AppError("Comment not found", 404);
  if (!comment.author.equals(userId)) throw new AppError("You can only change your own comments", 403);
  return { post, comment };
};

export const updateComment = asyncHandler(async (req, res) => {
  const { post, comment } = await findComment(req.params.id, req.params.commentId, req.user._id);
  comment.content = req.body.content.trim();
  await post.save();
  const populated = await populatePost(CommunityPost.findById(post._id));
  res.json({ comment: populated.comments.id(comment._id) });
});

export const deleteComment = asyncHandler(async (req, res) => {
  const { post, comment } = await findComment(req.params.id, req.params.commentId, req.user._id);
  comment.deleteOne();
  await post.save();
  res.json({ ok: true, commentCount: post.comments.length });
});
