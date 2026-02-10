import * as ProjectsService from "../services/projects.service.js";
import { HttpError } from "../utils/httpErrors.js";

export async function createProject(req, res, next) {
  try {
    const project = await ProjectsService.createProject(req.body);
    res.status(201).json(project);
  } catch (err) {
    next(err);
  }
}

export async function listProjects(req, res, next) {
  try {
    const { status, search, sortBy, sortOrder } = req.query;
    const projects = await ProjectsService.listProjects({
      status,
      search,
      sortBy,
      sortOrder,
    });
    res.json({ items: projects });
  } catch (err) {
    next(err);
  }
}

export async function getProjectById(req, res, next) {
  try {
    const project = await ProjectsService.getProjectById(req.params.id);
    if (!project) throw new HttpError(404, "Project not found");
    res.json(project);
  } catch (err) {
    next(err);
  }
}

export async function updateProjectStatus(req, res, next) {
  try {
    const project = await ProjectsService.updateProjectStatus(req.params.id, req.body);
    if (!project) throw new HttpError(404, "Project not found");
    res.json(project);
  } catch (err) {
    next(err);
  }
}

export async function deleteProject(req, res, next) {
  try {
    const ok = await ProjectsService.deleteProject(req.params.id);
    if (!ok) throw new HttpError(404, "Project not found");
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}

