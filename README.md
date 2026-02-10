## Project Tracking System (Full-Stack)

Small but complete **Project Tracking System** with:
- **Backend API** (Node.js + Express) for managing projects
- **Frontend dashboard** (React + Vite) to view/filter/search/sort, inspect details, update status, and soft-delete

### Entity: `Project`

Required fields:
- `id`
- `name` (required)
- `clientName` (required)
- `status` (`active` | `on_hold` | `completed`)
- `startDate` (required, `YYYY-MM-DD`)
- `endDate` (optional, `YYYY-MM-DD`, must be >= `startDate`)
- `createdAt`
- `updatedAt`

**Extra field (1)**:
- `description` (optional): useful for basic context without introducing more entities.

### Tech choices (quick)

- **Backend**: Express + file-based JSON persistence (simple, debuggable, no DB setup). Soft deletes via `deletedAt` internally.
- **Frontend**: React functional components + hooks. No heavy UI libs; just basic CSS.

---

## Setup

### Prereqs
- Node.js **18+** (for `crypto.randomUUID()` and `node --watch`)

### Backend

```bash
cd backend
npm install
npm run dev
```

Backend runs at `http://localhost:3001`.

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at `http://localhost:5173`.

#### Configure API base URL (optional)
By default the frontend calls `http://localhost:3001`. To change it:

```bash
export VITE_API_BASE_URL="http://localhost:3001"
```

---

## API Documentation

### Common
- **Content-Type**: `application/json`
- **Error shape**:

```json
{ "error": "Validation error", "details": { "field": "message" } }
```

### 1) Create Project
`POST /projects`

Body:

```json
{
  "name": "Website Revamp",
  "clientName": "Acme Corp",
  "status": "active",
  "startDate": "2026-02-01",
  "endDate": "2026-03-01",
  "description": "Optional notes"
}
```

Validation:
- `name`, `clientName`, `startDate` are required
- `status` must be one of `active | on_hold | completed` (defaults to `active`)
- `endDate >= startDate`

### 2) List Projects
`GET /projects`

Query params:
- `status`: `active | on_hold | completed`
- `search`: matches `name` OR `clientName` (case-insensitive)
- `sortBy`: `createdAt` | `startDate` (default `createdAt`)
- `sortOrder`: `asc` | `desc` (default `desc`)

Response:

```json
{ "items": [/* Project[] */] }
```

### 3) Get Project by ID
`GET /projects/:id`

404 if not found (or soft-deleted).

### 4) Update Project Status
`PATCH /projects/:id/status`

Body:

```json
{ "status": "on_hold" }
```

Valid transitions only:
- `active → on_hold | completed`
- `on_hold → active | completed`
- `completed →` (no transitions)

Invalid transitions return `400` with `details` including `from`, `to`, and `allowed`.

### 5) Delete Project (soft delete)
`DELETE /projects/:id`

- Returns `204` on success
- 404 if not found (or already deleted)

---

## Frontend Behavior (States & Edge Cases)

- **Loading**: shows “Loading…” while fetching
- **Empty list**: shows a helpful message when there are no projects
- **No results after filtering**: shows a “no results match your filters” message
- **API errors**: shows error message; backend also returns structured error JSON
- **Filters combine correctly**: status + search + sorting are sent together to the backend on each change

---

## Assumptions & Trade-offs

- **Persistence**: JSON file persistence (`backend/data/projects.json`) is intentionally simple.
  - Pros: easy setup, easy to inspect, good for the scope.
  - Cons: not safe for multi-process concurrency; not suited for high scale.
- **Soft delete**: implemented via internal `deletedAt` field; deleted records are not returned by API.
- **Dates**: `startDate`/`endDate` are `YYYY-MM-DD` strings so sorting and comparisons are straightforward and predictable.
- **Status transitions**: enforced on the backend so the frontend cannot bypass business rules.

---

## AI Usage Policy (Mandatory)

### Which AI tools were used
- **Cursor + GPT-5.2** (coding agent)

### For which parts
- **Backend**: scaffolding routes/controllers/services, validation patterns, and error handling structure
- **Frontend**: component breakdown, hook-based state management, and API wrapper shape
- **Debugging/Review**: identifying small correctness issues (e.g., avoiding refetch on selection changes)

### What I modified or rejected
- **Modified**: chose **file-based JSON persistence** instead of adding a database dependency to keep setup minimal and deterministic.
- **Modified**: added explicit status transition enforcement and structured validation errors instead of “best-effort” updates.
- **Rejected**: heavy UI frameworks/components in favor of simple, inspectable React + CSS.

### What I understand fully vs partially
- **Fully understand**: all code in this repository (routing, validation, persistence, UI state, and transitions).
- **Partially understand**: none.

