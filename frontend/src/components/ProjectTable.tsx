import type { Project } from "../api/projects";
import { StatusBadge } from "./StatusBadge";

export function ProjectTable({
  projects,
  selectedId,
  onSelect,
}: {
  projects: Project[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}) {
  return (
    <div className="card tableWrap" aria-label="Projects table">
      <table>
        <thead>
          <tr>
            <th style={{ width: "30%" }}>Name</th>
            <th style={{ width: "22%" }}>Client</th>
            <th style={{ width: 120 }}>Status</th>
            <th style={{ width: 130 }}>Start</th>
            <th style={{ width: 130 }}>End</th>
          </tr>
        </thead>
        <tbody>
          {projects.map((p) => {
            const isSelected = p.id === selectedId;
            return (
              <tr
                key={p.id}
                className={`clickable${isSelected ? " selectedRow" : ""}`}
                onClick={() => onSelect(p.id)}
                role="button"
                tabIndex={0}
                aria-selected={isSelected}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") onSelect(p.id);
                }}
                style={{ cursor: "pointer" }}
              >
                <td style={{ fontWeight: 650 }}>{p.name}</td>
                <td>{p.clientName}</td>
                <td>
                  <StatusBadge status={p.status} />
                </td>
                <td>{p.startDate}</td>
                <td className="muted">{p.endDate ?? "—"}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

