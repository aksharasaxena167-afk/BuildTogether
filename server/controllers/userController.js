import { body } from "express-validator";
import { User } from "../models/User.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { AppError } from "../utils/AppError.js";
import { recommendTeammatesForUser } from "../services/matchingService.js";
import { ConnectionRequest } from "../models/ConnectionRequest.js";
import mongoose from "mongoose";
import { Project } from "../models/Project.js";
import { Application } from "../models/Application.js";
import { Message } from "../models/Message.js";
import { DirectMessage } from "../models/DirectMessage.js";
import { Conversation } from "../models/Conversation.js";
import { Notification } from "../models/Notification.js";
import { Task } from "../models/Task.js";
import { createNotification } from "../services/notificationService.js";

export const updateProfileValidation = [
  body("name").optional().trim().isLength({ min: 2 }),
  body("bio").optional().isLength({ max: 500 }),
  body("skills").optional().isArray(),
  body("github").optional({ checkFalsy: true }).isURL({ protocols: ["http", "https"], require_protocol: true }),
  body("linkedin").optional({ checkFalsy: true }).isURL({ protocols: ["http", "https"], require_protocol: true }),
  body("avatar").optional().isString()
  ,body("pronouns").optional().isIn(["He/Him", "She/Her", ""])
  ,body("headline").optional().isLength({ max: 140 })
  ,body("college").optional().isLength({ max: 160 })
  ,body("company").optional().isLength({ max: 160 })
  ,body("location").optional().isLength({ max: 120 })
];

export const getMyProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id)
    .populate("createdProjects", "title description category status techStack requiredRoles members owner activityScore createdAt updatedAt")
    .populate("joinedProjects", "title description category status techStack requiredRoles members owner activityScore createdAt updatedAt");
  const connectionCount = await ConnectionRequest.countDocuments({ status: "Accepted", $or: [{ requester: req.user._id }, { recipient: req.user._id }] });
  res.json({ user: user.toObject({ transform: (_doc, ret) => { delete ret.password; ret.followerCount = ret.followers?.length || 0; ret.connectionCount = connectionCount; delete ret.followers; delete ret.following; return ret; } }) });
});

export const updateMyProfile = asyncHandler(async (req, res) => {
  const allowed = ["name", "avatar", "bio", "skills", "github", "linkedin", "pronouns", "headline", "college", "company", "location"];
  const updates = Object.fromEntries(Object.entries(req.body).filter(([key]) => allowed.includes(key)));
  if (req.body.skills) {
    updates.skills = [...new Map(req.body.skills.map((skill) => [String(skill).trim().toLowerCase(), String(skill).trim()]).filter(([key, value]) => key && value)).values()];
  }
  const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true, runValidators: true });
  res.json({ user });
});

export const uploadAvatar = asyncHandler(async (req, res) => {
  if (!req.file) throw new AppError("Choose a JPG, PNG, or WebP image under 5 MB", 422);
  const user = await User.findByIdAndUpdate(req.user._id, { avatar: `/uploads/avatars/${req.file.filename}` }, { new: true });
  res.json({ user });
});

export const removeAvatar = asyncHandler(async (req, res) => {
  const user = await User.findByIdAndUpdate(req.user._id, { avatar: "" }, { new: true });
  res.json({ user });
});

export const deleteMyAccount = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const ownedProjects = await Project.find({ owner: userId }).select("title").lean();
  if (ownedProjects.length) {
    const names = ownedProjects.slice(0, 3).map((project) => project.title).join(", ");
    const suffix = ownedProjects.length > 3 ? ` and ${ownedProjects.length - 3} more` : "";
    throw new AppError(`Transfer or remove ownership of your project${ownedProjects.length === 1 ? "" : "s"} before deleting your account: ${names}${suffix}. Shared projects are never deleted automatically.`, 409);
  }

  const memberProjects = await Project.find({ "members.user": userId }).select("_id owner").lean();
  const memberProjectIds = memberProjects.map((project) => project._id);
  const taskOwnerUpdates = memberProjects.map(async (project) => Task.updateMany(
    { project: project._id, createdBy: userId },
    { $set: { createdBy: project.owner }, $unset: { assignedTo: "" } }
  ));

  await Promise.all([
    ...taskOwnerUpdates,
    memberProjectIds.length ? Project.updateMany({ _id: { $in: memberProjectIds } }, { $pull: { members: { user: userId } } }) : Promise.resolve(),
    memberProjectIds.length ? Project.updateMany({ _id: { $in: memberProjectIds } }, { $unset: { "files.$[file].addedBy": "" } }, { arrayFilters: [{ "file.addedBy": userId }] }) : Promise.resolve(),
    Task.updateMany({ assignedTo: userId }, { $unset: { assignedTo: "" } }),
    Application.deleteMany({ applicant: userId }),
    Message.deleteMany({ sender: userId }),
    DirectMessage.deleteMany({ sender: userId }),
    Notification.deleteMany({ recipient: userId }),
    ConnectionRequest.deleteMany({ $or: [{ requester: userId }, { recipient: userId }] }),
    User.updateMany({ followers: userId }, { $pull: { followers: userId } }),
    User.updateMany({ following: userId }, { $pull: { following: userId } }),
    Conversation.updateMany({ participants: userId }, { $pull: { participants: userId }, $unset: { [`unreadCounts.${String(userId)}`]: "" } })
  ]);

  await Conversation.deleteMany({ participants: { $size: 0 } });
  await User.deleteOne({ _id: userId });
  res.json({ message: "Account deleted successfully" });
});

export const getUserById = asyncHandler(async (req, res) => {
  if (!validId(req.params.id)) throw new AppError("Invalid user id", 400);
  const user = await User.findById(req.params.id)
    .select("-password -email -followers -following")
    .populate("createdProjects", "title description category status techStack requiredRoles activityScore createdAt updatedAt")
    .populate("joinedProjects", "title description category status techStack requiredRoles activityScore createdAt updatedAt");

  if (!user) throw new AppError("User not found", 404);
  const publicUser = user.toObject();
  const followingByMe = await User.exists({ _id: req.user._id, following: user._id });
  const connection = await ConnectionRequest.findOne({
    $or: [
      { requester: req.user._id, recipient: user._id },
      { requester: user._id, recipient: req.user._id }
    ]
  }).select("_id status requester recipient").lean();
  publicUser.connectionStatus = String(user._id) === String(req.user._id)
    ? "self"
    : connection?.status === "Accepted"
      ? "connected"
      : connection?.status === "Pending"
        ? (String(connection.requester) === String(req.user._id) ? "pending_outgoing" : "pending_incoming")
        : "none";
  if (connection) publicUser.connectionRequestId = connection._id;
  publicUser.followingByMe = Boolean(followingByMe);
  res.json({ user: publicUser });
});

export const followUser = asyncHandler(async (req, res) => {
  if (String(req.params.id) === String(req.user._id)) throw new AppError("You cannot follow yourself", 400);
  const target = await User.findById(req.params.id);
  if (!target) throw new AppError("User not found", 404);
  await User.findByIdAndUpdate(req.user._id, { $addToSet: { following: target._id } });
  await User.findByIdAndUpdate(target._id, { $addToSet: { followers: req.user._id } });
  res.json({ followerCount: (target.followers || []).filter((id) => String(id) !== String(req.user._id)).length + 1 });
});

export const unfollowUser = asyncHandler(async (req, res) => {
  const target = await User.findById(req.params.id);
  if (!target) throw new AppError("User not found", 404);
  await User.findByIdAndUpdate(req.user._id, { $pull: { following: target._id } });
  await User.findByIdAndUpdate(target._id, { $pull: { followers: req.user._id } });
  res.json({ followerCount: Math.max((target.followers || []).length - 1, 0) });
});

export const getTeammateRecommendations = asyncHandler(async (req, res) => {
  const teammates = await recommendTeammatesForUser(req.user);
  res.json({ teammates });
});

const validId = (value) => mongoose.isValidObjectId(value);

export const listConnections = asyncHandler(async (req, res) => {
  const me = req.user._id;
  const [incoming, outgoing, accepted] = await Promise.all([
    ConnectionRequest.find({ recipient: me, status: "Pending" }).populate("requester", "name avatar headline college company skills").sort({ createdAt: -1 }),
    ConnectionRequest.find({ requester: me, status: "Pending" }).populate("recipient", "name avatar headline college company skills").sort({ createdAt: -1 }),
    ConnectionRequest.find({ status: "Accepted", $or: [{ requester: me }, { recipient: me }] }).populate("requester recipient", "name avatar headline college company skills").sort({ updatedAt: -1 })
  ]);
  res.json({ incoming, outgoing, connections: accepted.map((item) => ({ ...item.toObject(), user: String(item.requester._id) === String(me) ? item.recipient : item.requester })) });
});

export const sendConnectionRequest = asyncHandler(async (req, res) => {
  if (!validId(req.params.id)) throw new AppError("Invalid user id", 400);
  if (String(req.params.id) === String(req.user._id)) throw new AppError("You cannot connect with yourself", 400);
  const recipient = await User.findById(req.params.id);
  if (!recipient) throw new AppError("User not found", 404);
  const existing = await ConnectionRequest.findOne({ $or: [{ requester: req.user._id, recipient: recipient._id }, { requester: recipient._id, recipient: req.user._id }] });
  if (existing?.status === "Accepted") throw new AppError("You are already connected", 409);
  if (existing?.status === "Pending") throw new AppError("A connection request already exists", 409);
  const request = existing ? await ConnectionRequest.findByIdAndUpdate(existing._id, { requester: req.user._id, recipient: recipient._id, status: "Pending" }, { new: true }) : await ConnectionRequest.create({ requester: req.user._id, recipient: recipient._id });
  await createNotification({ io: req.io, recipient: recipient._id, actor: req.user._id, type: "connection", message: `${req.user.name} sent you a connection request` });
  await request.populate("requester recipient", "name avatar headline college company skills");
  res.status(201).json({ request });
});

export const updateConnectionRequest = asyncHandler(async (req, res) => {
  if (!validId(req.params.requestId)) throw new AppError("Invalid request id", 400);
  const request = await ConnectionRequest.findById(req.params.requestId);
  if (!request) throw new AppError("Connection request not found", 404);
  const { action } = req.body;
  if (action === "accept" || action === "reject") {
    if (String(request.recipient) !== String(req.user._id) || request.status !== "Pending") throw new AppError("You cannot modify this request", 403);
    request.status = action === "accept" ? "Accepted" : "Rejected";
  } else if (action === "cancel") {
    if (String(request.requester) !== String(req.user._id) || request.status !== "Pending") throw new AppError("You cannot cancel this request", 403);
    await request.deleteOne();
    return res.json({ ok: true });
  } else if (action === "remove") {
    if (request.status !== "Accepted" || (![String(request.requester), String(request.recipient)].includes(String(req.user._id)))) throw new AppError("You cannot remove this connection", 403);
    await request.deleteOne();
    return res.json({ ok: true });
  } else throw new AppError("Unsupported connection action", 422);
  await request.save();
  if (action === "accept") {
    await createNotification({ io: req.io, recipient: request.requester, actor: req.user._id, type: "connection", message: `${req.user.name} accepted your connection request` });
  }
  await request.populate("requester recipient", "name avatar headline college company skills");
  res.json({ request });
});
