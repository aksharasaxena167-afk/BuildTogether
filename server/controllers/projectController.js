import { body, query } from "express-validator";
import { Application } from "../models/Application.js";
import { Project } from "../models/Project.js";
import { User } from "../models/User.js";
import { AppError } from "../utils/AppError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { recommendProjectsForUser } from "../services/matchingService.js";
import { createNotification } from "../services/notificationService.js";
import { removeStoredImages } from "../middleware/imageUpload.js";

export const projectValidation = [
  body("title").trim().isLength({ min: 3, max: 120 }),
  body("description").trim().isLength({ min: 20, max: 2000 }),
  body("category").trim().notEmpty(),
  body("techStack").isArray(),
  body("requiredRoles").isArray(),
  body("difficulty").optional().isIn(["Beginner", "Intermediate", "Advanced"]),
  body("status").optional().isIn(["Recruiting", "Building", "Launched", "Paused"])
];

export const listProjectValidation = [
  query("search").optional().isString(),
  query("category").optional().isString(),
  query("skill").optional().isString(),
  query("tech").optional().isString(),
  query("sort").optional().isIn(["activity", "newest"])
];

export const listProjects = asyncHandler(async (req, res) => {
  const { search, category, skill, tech, sort = "activity" } = req.query;
  const filter = {};

  if (search) filter.$text = { $search: search };
  if (category) filter.category = category;
  if (skill) filter.requiredRoles = skill;
  if (tech) filter.techStack = tech;

  const projects = await Project.find(filter)
    .populate("owner", "name avatar skills")
    .populate("members.user", "name avatar")
    .sort(sort === "newest" ? { createdAt: -1 } : { activityScore: -1, updatedAt: -1 });

  res.json({ projects });
});

export const createProject = asyncHandler(async (req, res) => {
  const project = await Project.create({
    ...req.body,
    owner: req.user._id,
    members: [{ user: req.user._id, role: "Founder" }]
  });

  await User.findByIdAndUpdate(req.user._id, {
    $addToSet: { createdProjects: project._id, joinedProjects: project._id },
    $inc: { "contributionStats.projectsCreated": 1, "contributionStats.projectsJoined": 1 }
  });

  res.status(201).json({ project });
});

export const uploadProjectCover = asyncHandler(async (req, res) => {
  if (!req.file) throw new AppError("Choose a JPG, PNG, or WebP cover image", 422);
  res.status(201).json({ coverImage: `/uploads/covers/${req.file.filename}` });
});

export const updateProjectCover = asyncHandler(async (req, res) => {
  const project = await Project.findById(req.params.id);
  if (!project) throw new AppError("Project not found", 404);
  if (!project.owner.equals(req.user._id)) throw new AppError("Only the owner can update this project", 403);
  if (!req.file && req.body.remove !== "true") throw new AppError("Choose a cover image or remove the current cover", 422);
  const previousCover = project.coverImage;
  project.coverImage = req.body.remove === "true" ? "" : `/uploads/covers/${req.file.filename}`;
  await project.save();
  if (previousCover && previousCover !== project.coverImage) await removeStoredImages([previousCover], "covers");
  res.json({ project });
});

export const getProject = asyncHandler(async (req, res) => {
  const project = await Project.findById(req.params.id)
    .populate("owner", "name avatar bio skills github linkedin")
    .populate("members.user", "name avatar skills")
    .lean();
  const applications = await Application.find({ project: req.params.id })
    .populate("applicant", "name avatar skills bio")
    .sort({ createdAt: -1 });

  if (!project) throw new AppError("Project not found", 404);
  res.json({ project, applications });
});

export const updateProject = asyncHandler(async (req, res) => {
  const project = await Project.findById(req.params.id);
  if (!project) throw new AppError("Project not found", 404);
  if (!project.owner.equals(req.user._id)) throw new AppError("Only the owner can update this project", 403);

  Object.assign(project, req.body);
  await project.save();
  req.io.to(`project:${project._id}`).emit("project:updated", project);
  res.json({ project });
});

export const deleteProject = asyncHandler(async (req, res) => {
  const project = await Project.findById(req.params.id);
  if (!project) throw new AppError("Project not found", 404);
  if (!project.owner.equals(req.user._id)) throw new AppError("Only the owner can delete this project", 403);

  await Project.deleteOne({ _id: project._id });
  await Application.deleteMany({ project: project._id });
  if (project.coverImage) await removeStoredImages([project.coverImage], "covers");
  res.status(204).send();
});

export const applyToProject = asyncHandler(async (req, res) => {
  const project = await Project.findById(req.params.id);
  if (!project) throw new AppError("Project not found", 404);
  if (project.members.some((member) => member.user.equals(req.user._id))) {
    throw new AppError("You are already a member", 409);
  }

  const existingApplication = await Application.findOne({ applicant: req.user._id, project: project._id });
  if (existingApplication) throw new AppError("You have already applied to this project", 409);

  const application = await Application.create({
    applicant: req.user._id,
    project: project._id,
    role: req.body.role,
    note: req.body.note
  });

  await createNotification({
    io: req.io,
    // The owner is read from the project record, never inferred from the requester.
    recipient: project.owner,
    type: "application",
    message: `${req.user.name} applied to join ${project.title}`,
    project: project._id,
    application: application._id,
    actor: req.user._id
  });

  res.status(201).json({ application });
});

export const reviewApplication = asyncHandler(async (req, res) => {
  const { status } = req.body;
  const project = await Project.findById(req.params.id);
  const application = await Application.findById(req.params.applicationId);

  if (!project || !application) throw new AppError("Application not found", 404);
  if (!project.owner.equals(req.user._id)) throw new AppError("Only the owner can review applicants", 403);
  if (!["Accepted", "Rejected"].includes(status)) throw new AppError("Invalid application status", 422);

  application.status = status;
  await application.save();

  if (status === "Accepted") {
    project.members.addToSet({ user: application.applicant, role: application.role });
    project.activityScore += 5;
    await project.save();
    await User.findByIdAndUpdate(application.applicant, {
      $addToSet: { joinedProjects: project._id },
      $inc: { "contributionStats.projectsJoined": 1 }
    });
  }

  await createNotification({
    io: req.io,
    recipient: application.applicant,
    type: "application",
    message: `Your application for ${project.title} was ${status.toLowerCase()}`,
    project: project._id
  });

  req.io.to(`project:${project._id}`).emit("project:members-updated", project.members);
  res.json({ application, project });
});

export const getProjectRecommendations = asyncHandler(async (req, res) => {
  const projects = await recommendProjectsForUser(req.user);
  res.json({ projects });
});
