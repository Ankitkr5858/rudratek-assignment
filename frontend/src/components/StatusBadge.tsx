import type { ProjectStatus } from "../api/projects";

export function StatusBadge({ status }: { status: ProjectStatus }) {
  return <span className={`badge ${status}`}>{label(status)}</span>;
}

function label(s: ProjectStatus) {
  if (s === "active") return "Active";
  if (s === "on_hold") return "On hold";
  return "Completed";
}

