import { randomUUID } from "node:crypto";
import * as Repo from "../repositories/projects.repo.js";
import {
  parseAndValidateCreateProject,
  parseAndValidateListQuery,
  parseAndValidateStatusPatch,
  validNextStatuses,
} from "../validation/projects.validation.js";
import { HttpError } from "../utils/httpErrors.js";

export async function createProject(input) {
  const parsed = parseAndValidateCreateProject(input);

  const now = new Date().toISOString();
  const project = {
    id: randomUUID(),
    name: parsed.name,
    clientName: parsed.clientName,
    status: parsed.status,
    startDate: parsed.startDate,
    endDate: parsed.endDate ?? null,
    description: parsed.description ?? null, // extra field (documented in README)
    createdAt: now,
    updatedAt: now,
    deletedAt: null,
  };

  await Repo.insert(project);
  return sanitize(project);
}

export async function listProjects(query) {
  const q = parseAndValidateListQuery(query);

  let items = await Repo.listActive();

  if (q.status) items = items.filter((p) => p.status === q.status);
  if (q.search) {
    const s = q.search.toLowerCase();
    items = items.filter(
      (p) => p.name.toLowerCase().includes(s) || p.clientName.toLowerCase().includes(s),
    );
  }

  const sortKey = q.sortBy;
  const dir = q.sortOrder === "asc" ? 1 : -1;
  items.sort((a, b) => {
    const av = a[sortKey];
    const bv = b[sortKey];
    if (av === bv) return 0;
    return av > bv ? dir : -dir;
  });

  return items.map(sanitize);
}

export async function getProjectById(id) {
  const p = await Repo.getById(id);
  if (!p || p.deletedAt) return null;
  return sanitize(p);
}

export async function updateProjectStatus(id, body) {
  const patch = parseAndValidateStatusPatch(body);
  const existing = await Repo.getById(id);
  if (!existing || existing.deletedAt) return null;

  const allowed = validNextStatuses(existing.status);
  if (!allowed.includes(patch.status)) {
    throw new HttpError(400, "Invalid status transition", {
      from: existing.status,
      to: patch.status,
      allowed,
    });
  }

  const updated = {
    ...existing,
    status: patch.status,
    updatedAt: new Date().toISOString(),
  };
  await Repo.update(updated);
  return sanitize(updated);
}

export async function deleteProject(id) {
  const existing = await Repo.getById(id);
  if (!existing || existing.deletedAt) return false;

  const updated = {
    ...existing,
    deletedAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  await Repo.update(updated);
  return true;
}

function sanitize(project) {
  // keep soft-delete metadata internal
  // eslint-disable-next-line no-unused-vars
  const { deletedAt, ...rest } = project;
  return rest;
}

