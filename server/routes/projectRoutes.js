import express from "express";
import {
  applyToProject,
  createProject,
  deleteProject,
  getProject,
  getProjectRecommendations,
  listProjectValidation,
  listProjects,
  projectValidation,
  reviewApplication,
  updateProject
} from "../controllers/projectController.js";
import {
  createMessage,
  createTask,
  listMessages,
  listTasks,
  postAnnouncement,
  taskValidation,
  updateTask
} from "../controllers/workspaceController.js";
import { protect } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";

const router = express.Router();

router.use(protect);
router.get("/", listProjectValidation, validate, listProjects);
router.post("/", projectValidation, validate, createProject);
router.get("/recommendations", getProjectRecommendations);
router.get("/:id", getProject);
router.put("/:id", projectValidation, validate, updateProject);
router.delete("/:id", deleteProject);
router.post("/:id/apply", applyToProject);
router.patch("/:id/applications/:applicationId", reviewApplication);
router.get("/:projectId/tasks", listTasks);
router.post("/:projectId/tasks", taskValidation, validate, createTask);
router.get("/:projectId/messages", listMessages);
router.post("/:projectId/messages", createMessage);
router.post("/:projectId/announcements", postAnnouncement);
router.patch("/tasks/:id", taskValidation, validate, updateTask);

export default router;
