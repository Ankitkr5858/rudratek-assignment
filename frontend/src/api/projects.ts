export type ProjectStatus = "active" | "on_hold" | "completed";

export type Project = {
  id: string;
  name: string;
  clientName: string;
  status: ProjectStatus;
  startDate: string; // YYYY-MM-DD
  endDate: string | null; // YYYY-MM-DD
  description: string | null;
  createdAt: string; // ISO datetime
  updatedAt: string; // ISO datetime
};

export type ListProjectsResponse = { items: Project[] };

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:3001";

export async function listProjects(params: {
  status?: ProjectStatus | "";
  search?: string;
  sortBy?: "createdAt" | "startDate";
  sortOrder?: "asc" | "desc";
}): Promise<ListProjectsResponse> {
  const url = new URL(`${API_BASE}/projects`);
  if (params.status) url.searchParams.set("status", params.status);
  if (params.search) url.searchParams.set("search", params.search);
  if (params.sortBy) url.searchParams.set("sortBy", params.sortBy);
  if (params.sortOrder) url.searchParams.set("sortOrder", params.sortOrder);

  const res = await fetch(url);
  return await handle(res);
}

export async function getProject(id: string): Promise<Project> {
  const res = await fetch(`${API_BASE}/projects/${id}`);
  return await handle(res);
}

export async function createProject(input: {
  name: string;
  clientName: string;
  status?: ProjectStatus;
  startDate: string;
  endDate?: string;
  description?: string;
}): Promise<Project> {
  const res = await fetch(`${API_BASE}/projects`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(input),
  });
  return await handle(res);
}

export async function patchProjectStatus(id: string, status: ProjectStatus): Promise<Project> {
  const res = await fetch(`${API_BASE}/projects/${id}/status`, {
    method: "PATCH",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ status }),
  });
  return await handle(res);
}

export async function deleteProject(id: string): Promise<void> {
  const res = await fetch(`${API_BASE}/projects/${id}`, { method: "DELETE" });
  if (res.status === 204) return;
  await handle(res);
}

async function handle(res: Response): Promise<any> {
  const contentType = res.headers.get("content-type") ?? "";
  const isJson = contentType.includes("application/json");
  const payload = isJson ? await res.json() : await res.text();

  if (!res.ok) {
    const message =
      (payload && typeof payload === "object" && "error" in payload && (payload as any).error) ||
      `Request failed (${res.status})`;
    const details = payload && typeof payload === "object" && "details" in payload ? (payload as any).details : null;
    const err = new Error(message) as Error & { status?: number; details?: any };
    err.status = res.status;
    err.details = details;
    throw err;
  }

  return payload;
}

