import { Router } from "express";
import {
  createProject,
  deleteProject,
  getProjectById,
  listProjects,
  updateProjectStatus,
} from "../controllers/projects.controller.js";

export const projectsRouter = Router();

projectsRouter.post("/", createProject);
projectsRouter.get("/", listProjects);
projectsRouter.get("/:id", getProjectById);
projectsRouter.patch("/:id/status", updateProjectStatus);
projectsRouter.delete("/:id", deleteProject);

