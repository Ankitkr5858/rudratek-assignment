import { useMemo, useState, type FormEvent } from "react";
import type { Project } from "../api/projects";
import { createProject } from "../api/projects";

export function CreateProjectForm({ onCreated }: { onCreated: (p: Project) => void }) {
  const [name, setName] = useState("");
  const [clientName, setClientName] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [description, setDescription] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string> | null>(null);

  const endMin = useMemo(() => (startDate ? startDate : undefined), [startDate]);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setFieldErrors(null);
    setBusy(true);
    try {
      const p = await createProject({
        name,
        clientName,
        startDate,
        endDate: endDate || undefined,
        description: description || undefined,
      });
      onCreated(p);
      setName("");
      setClientName("");
      setStartDate("");
      setEndDate("");
      setDescription("");
    } catch (err: any) {
      setError(err?.message ?? "Failed to create project");
      const details = err?.details;
      if (details && typeof details === "object") {
        const next: Record<string, string> = {};
        for (const [k, v] of Object.entries(details)) next[k] = String(v);
        setFieldErrors(next);
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="card panel" onSubmit={onSubmit} style={{ marginBottom: 16 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 12 }}>
        <div style={{ fontWeight: 800, fontSize: 14, letterSpacing: "0.01em" }}>Create project</div>
        <div className="help">Fields marked * are required</div>
      </div>

      <div className="divider" />

      <div className="fieldGrid">
        <div>
          <div className="label">Project name *</div>
          <input value={name} onChange={(e) => setName(e.target.value)} required />
          {fieldErrors?.name ? <div className="error" style={{ marginTop: 6 }}>{fieldErrors.name}</div> : null}
        </div>
        <div>
          <div className="label">Client name *</div>
          <input value={clientName} onChange={(e) => setClientName(e.target.value)} required />
          {fieldErrors?.clientName ? (
            <div className="error" style={{ marginTop: 6 }}>{fieldErrors.clientName}</div>
          ) : null}
        </div>
      </div>

      <div className="fieldGrid" style={{ marginTop: 12 }}>
        <div>
          <div className="label">Start date *</div>
          <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} required />
          {fieldErrors?.startDate ? <div className="error" style={{ marginTop: 6 }}>{fieldErrors.startDate}</div> : null}
        </div>
        <div>
          <div className="label">End date</div>
          <input type="date" min={endMin} value={endDate} onChange={(e) => setEndDate(e.target.value)} />
          {fieldErrors?.endDate ? <div className="error" style={{ marginTop: 6 }}>{fieldErrors.endDate}</div> : null}
        </div>
      </div>

      <div style={{ marginTop: 12 }}>
        <div className="label">Description</div>
        <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={2} style={{ width: "100%" }} />
      </div>

      <div className="btnRow" style={{ marginTop: 12, justifyContent: "space-between" }}>
        <button disabled={busy} type="submit">
          {busy ? "Creating…" : "Create project"}
        </button>
        {error ? <div className="error">{error}</div> : null}
      </div>
    </form>
  );
}

