import { useEffect, useMemo, useState } from "react";
import type { Project, ProjectStatus } from "./api/projects";
import { listProjects } from "./api/projects";
import { CreateProjectForm } from "./components/CreateProjectForm";
import { ProjectDetailPanel } from "./components/ProjectDetailPanel";
import { ProjectTable } from "./components/ProjectTable";

export function App() {
  const [items, setItems] = useState<Project[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const [status, setStatus] = useState<ProjectStatus | "">("");
  const [searchInput, setSearchInput] = useState("");
  const [sortBy, setSortBy] = useState<"createdAt" | "startDate">("createdAt");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const selected = useMemo(() => items.find((p) => p.id === selectedId) ?? null, [items, selectedId]);
  const search = useDebouncedValue(searchInput.trim(), 250);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    listProjects({ status, search, sortBy, sortOrder })
      .then((r) => {
        if (cancelled) return;
        setItems(r.items);
        setSelectedId((curr) => (curr && r.items.some((p) => p.id === curr) ? curr : null));
      })
      .catch((e: any) => {
        if (cancelled) return;
        setError(e?.message ?? "Failed to fetch projects");
      })
      .finally(() => {
        if (cancelled) return;
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [status, search, sortBy, sortOrder]);

  const emptyState = useMemo(() => {
    if (loading) return null;
    if (error) return null;
    if (items.length === 0) {
      const hasFilters = Boolean(status || search.trim());
      return hasFilters ? "No results match your filters." : "No projects yet. Create your first project above.";
    }
    return null;
  }, [items.length, loading, error, status, search]);

  function onCreated(p: Project) {
    setItems((prev) => [p, ...prev]);
    setSelectedId(p.id);
  }

  function onUpdated(p: Project) {
    setItems((prev) => prev.map((x) => (x.id === p.id ? p : x)));
  }

  function onDeleted(id: string) {
    setItems((prev) => prev.filter((x) => x.id !== id));
    if (selectedId === id) setSelectedId(null);
  }

  function clearFilters() {
    setStatus("");
    setSearchInput("");
    setSortBy("createdAt");
    setSortOrder("desc");
  }

  return (
    <div className="container">
      <div className="topbar">
        <div className="title">
          <h1>Project Tracking</h1>
          <div className="muted">Backend-driven filters/search/sorting, with strict status transitions.</div>
        </div>
        <div className="pill">
          <span className="muted">Showing</span>
          <strong>{items.length}</strong>
          <span className="muted">projects</span>
        </div>
      </div>

      <CreateProjectForm onCreated={onCreated} />

      <div className="card panel" style={{ marginBottom: 16 }}>
        <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
          <div style={{ fontWeight: 800, fontSize: 14, letterSpacing: "0.01em" }}>Filters</div>
          <div className="btnRow">
            <button className="secondary" type="button" onClick={clearFilters} disabled={loading}>
              Clear filters
            </button>
          </div>
        </div>

        <div className="divider" />

        <div className="row">
          <div style={{ flex: 1, minWidth: 280 }}>
            <div className="label">Search</div>
            <input
              placeholder="Project or client name…"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              style={{ width: "100%" }}
            />
          </div>

          <div style={{ minWidth: 180 }}>
            <div className="label">Status</div>
            <select value={status} onChange={(e) => setStatus(e.target.value as any)} style={{ width: "100%" }}>
              <option value="">All</option>
              <option value="active">Active</option>
              <option value="on_hold">On hold</option>
              <option value="completed">Completed</option>
            </select>
          </div>

          <div style={{ minWidth: 190 }}>
            <div className="label">Sort by</div>
            <select value={sortBy} onChange={(e) => setSortBy(e.target.value as any)} style={{ width: "100%" }}>
              <option value="createdAt">Created</option>
              <option value="startDate">Start date</option>
            </select>
          </div>

          <div style={{ minWidth: 160 }}>
            <div className="label">Order</div>
            <select value={sortOrder} onChange={(e) => setSortOrder(e.target.value as any)} style={{ width: "100%" }}>
              <option value="desc">Newest first</option>
              <option value="asc">Oldest first</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="muted" style={{ marginTop: 10 }}>
            Loading…
          </div>
        ) : null}
        {error ? (
          <div className="error" style={{ marginTop: 10 }}>
            {error}
          </div>
        ) : null}
        {emptyState ? (
          <div className="muted" style={{ marginTop: 10 }}>
            {emptyState}
          </div>
        ) : null}
      </div>

      <div className="split">
        <div>
          <ProjectTable projects={items} selectedId={selectedId} onSelect={setSelectedId} />
        </div>
        <div>
          <ProjectDetailPanel project={selected} onProjectUpdated={onUpdated} onProjectDeleted={onDeleted} />
        </div>
      </div>
    </div>
  );
}

function useDebouncedValue<T>(value: T, delayMs: number) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delayMs);
    return () => clearTimeout(t);
  }, [value, delayMs]);
  return debounced;
}

