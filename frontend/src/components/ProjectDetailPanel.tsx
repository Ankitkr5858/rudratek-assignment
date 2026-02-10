import { useMemo, useState, type ChangeEvent } from "react";
import type { Project, ProjectStatus } from "../api/projects";
import { deleteProject, patchProjectStatus } from "../api/projects";
import { StatusBadge } from "./StatusBadge";

export function ProjectDetailPanel({
  project,
  onProjectUpdated,
  onProjectDeleted,
}: {
  project: Project | null;
  onProjectUpdated: (p: Project) => void;
  onProjectDeleted: (id: string) => void;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [details, setDetails] = useState<any>(null);

  const nextOptions = useMemo(() => validNextStatuses(project?.status), [project?.status]);

  if (!project) {
    return (
      <div className="card panel">
        <div className="muted">Select a project to see details.</div>
      </div>
    );
  }

  const projectId = project.id;

  async function onChangeStatus(next: ProjectStatus) {
    setError(null);
    setDetails(null);
    setBusy(true);
    try {
      const updated = await patchProjectStatus(projectId, next);
      onProjectUpdated(updated);
    } catch (e: any) {
      setError(e?.message ?? "Failed to update status");
      setDetails(e?.details ?? null);
    } finally {
      setBusy(false);
    }
  }

  async function onDelete() {
    if (!confirm("Soft delete this project?")) return;
    setError(null);
    setDetails(null);
    setBusy(true);
    try {
      await deleteProject(projectId);
      onProjectDeleted(projectId);
    } catch (e: any) {
      setError(e?.message ?? "Failed to delete project");
      setDetails(e?.details ?? null);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="card panel">
      <div className="row" style={{ justifyContent: "space-between" }}>
        <div>
          <div style={{ fontSize: 18, fontWeight: 700 }}>{project.name}</div>
          <div className="muted">{project.clientName}</div>
        </div>
        <StatusBadge status={project.status} />
      </div>

      <div style={{ marginTop: 12, display: "grid", gap: 8 }}>
        <Field label="ID" value={project.id} mono />
        <Field label="Start date" value={project.startDate} />
        <Field label="End date" value={project.endDate ?? "—"} />
        <Field label="Created" value={formatDateTime(project.createdAt)} />
        <Field label="Updated" value={formatDateTime(project.updatedAt)} />
        <Field label="Description" value={project.description ?? "—"} />
      </div>

      <div style={{ marginTop: 14, display: "grid", gap: 10 }}>
        <div className="row">
          <label className="muted">Change status</label>
          <select
            disabled={busy || nextOptions.length === 0}
            value=""
            onChange={(e: ChangeEvent<HTMLSelectElement>) => {
              const v = e.target.value as ProjectStatus;
              if (v) onChangeStatus(v);
              e.currentTarget.value = "";
            }}
          >
            <option value="" disabled>
              {nextOptions.length ? "Select…" : "No transitions"}
            </option>
            {nextOptions.map((s: ProjectStatus) => (
              <option key={s} value={s}>
                {s === "on_hold" ? "on_hold (On hold)" : s}
              </option>
            ))}
          </select>
        </div>

        <div className="row">
          <button className="danger" disabled={busy} onClick={onDelete}>
            Delete
          </button>
        </div>

        {error ? <div className="error">{error}</div> : null}
        {details ? (
          <pre
            className="card"
            style={{
              margin: 0,
              padding: 10,
              background: "#f8fafc",
              borderColor: "#fecaca",
              whiteSpace: "pre-wrap",
              fontSize: 12,
              overflow: "auto",
            }}
          >
            {JSON.stringify(details, null, 2)}
          </pre>
        ) : null}
      </div>
    </div>
  );
}

function Field({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div>
      <div className="muted" style={{ fontSize: 12 }}>
        {label}
      </div>
      <div style={mono ? { fontFamily: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace" } : undefined}>
        {value}
      </div>
    </div>
  );
}

function formatDateTime(iso: string) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString();
}

function validNextStatuses(from?: ProjectStatus | null): ProjectStatus[] {
  if (!from) return [];
  if (from === "active") return ["on_hold", "completed"];
  if (from === "on_hold") return ["active", "completed"];
  return [];
}

