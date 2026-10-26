import { body } from "express-validator";
import { Message } from "../models/Message.js";
import { Project } from "../models/Project.js";
import { Task } from "../models/Task.js";
import { User } from "../models/User.js";
import { AppError } from "../utils/AppError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { createNotification } from "../services/notificationService.js";

export const taskValidation = [
  body("title").trim().notEmpty(),
  body("description").optional().isString(),
  body("assignedTo").optional().isMongoId(),
  body("status").optional().isIn(["Backlog", "In Progress", "Review", "Done"])
];

export const taskUpdateValidation = [
  body("title").optional().trim().notEmpty().isLength({ max: 120 }),
  body("description").optional().isString().isLength({ max: 1000 }),
  body("assignedTo").optional().isMongoId(),
  body("status").optional().isIn(["Backlog", "In Progress", "Review", "Done"])
];

const assertMember = async (projectId, userId) => {
  const project = await Project.findById(projectId);
  if (!project) throw new AppError("Project not found", 404);
  if (!project.members.some((member) => member.user.equals(userId))) {
    throw new AppError("Project membership required", 403);
  }
  return project;
};

export const listTasks = asyncHandler(async (req, res) => {
  await assertMember(req.params.projectId, req.user._id);
  const tasks = await Task.find({ project: req.params.projectId }).populate("assignedTo", "name avatar").sort({ createdAt: -1 }).lean();
  const validStatuses = new Set(["Backlog", "In Progress", "Review", "Done"]);
  tasks.forEach((task) => {
    if (!validStatuses.has(task.status)) task.status = "Backlog";
  });
  res.json({ tasks });
});

export const createTask = asyncHandler(async (req, res) => {
  await assertMember(req.params.projectId, req.user._id);
  const task = await Task.create({ ...req.body, project: req.params.projectId, createdBy: req.user._id });

  if (task.assignedTo) {
    await createNotification({
      io: req.io,
      recipient: task.assignedTo,
      type: "task",
      message: `You were assigned: ${task.title}`,
      project: task.project
    });
  }

  req.io.to(`project:${req.params.projectId}`).emit("task:created", task);
  res.status(201).json({ task });
});

export const updateTask = asyncHandler(async (req, res) => {
  const task = await Task.findById(req.params.id);
  if (!task) throw new AppError("Task not found", 404);
  await assertMember(task.project, req.user._id);

  const previousStatus = task.status;
  const updates = {};
  ["title", "description", "assignedTo", "status"].forEach((field) => {
    if (req.body[field] !== undefined) updates[field] = req.body[field];
  });
  Object.assign(task, updates);
  if (!["Backlog", "In Progress", "Review", "Done"].includes(task.status)) task.status = "Backlog";
  if (task.status === "Done" && previousStatus !== "Done") {
    task.completedAt = new Date();
    await User.findByIdAndUpdate(req.user._id, { $inc: { "contributionStats.tasksCompleted": 1 } });
  }
  await task.save();

  req.io.to(`project:${task.project}`).emit("task:updated", task);
  res.json({ task });
});

export const listMessages = asyncHandler(async (req, res) => {
  await assertMember(req.params.projectId, req.user._id);
  const messages = await Message.find({ project: req.params.projectId })
    .populate("sender", "name avatar")
    .sort({ createdAt: 1 })
    .limit(200);
  res.json({ messages });
});

export const createMessage = asyncHandler(async (req, res) => {
  await assertMember(req.params.projectId, req.user._id);
  const message = await Message.create({
    project: req.params.projectId,
    sender: req.user._id,
    content: req.body.content
  });
  await message.populate("sender", "name avatar");
  req.io.to(`project:${req.params.projectId}`).emit("message:new", message);
  res.status(201).json({ message });
});

export const postAnnouncement = asyncHandler(async (req, res) => {
  const project = await assertMember(req.params.projectId, req.user._id);
  project.announcement = req.body.message;
  project.activityScore += 2;
  await project.save();

  await Promise.all(
    project.members.map((member) =>
      createNotification({
        io: req.io,
        recipient: member.user,
        type: "announcement",
        message: `${project.title}: ${req.body.message}`,
        project: project._id
      })
    )
  );

  req.io.to(`project:${project._id}`).emit("announcement:new", { message: req.body.message, project: project._id });
  res.json({ project });
});
