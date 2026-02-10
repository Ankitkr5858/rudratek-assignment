import { HttpError } from "../utils/httpErrors.js";
import { isIsoDateOnly, normalizeDateOnly } from "../utils/date.js";

export const STATUSES = ["active", "on_hold", "completed"];

export function parseAndValidateCreateProject(input) {
  if (!input || typeof input !== "object") throw new HttpError(400, "Invalid JSON body");

  const name = toTrimmedString(input.name);
  const clientName = toTrimmedString(input.clientName);
  const statusProvided = input.status !== undefined && input.status !== null;
  const status = statusProvided ? toTrimmedString(input.status) : "active";
  const startDate = toTrimmedString(input.startDate);
  const endDate = input.endDate === undefined || input.endDate === null ? null : toTrimmedString(input.endDate);
  const description =
    input.description === undefined || input.description === null ? null : toTrimmedString(input.description);

  const errors = {};
  if (!name) errors.name = "name is required";
  if (!clientName) errors.clientName = "clientName is required";
  if (!startDate) errors.startDate = "startDate is required";

  if (statusProvided && !status) errors.status = `status must be one of: ${STATUSES.join(", ")}`;
  if (status && !STATUSES.includes(status)) errors.status = `status must be one of: ${STATUSES.join(", ")}`;

  if (startDate && !isIsoDateOnly(startDate)) errors.startDate = "startDate must be YYYY-MM-DD";
  if (endDate && !isIsoDateOnly(endDate)) errors.endDate = "endDate must be YYYY-MM-DD";

  if (startDate && endDate && isIsoDateOnly(startDate) && isIsoDateOnly(endDate)) {
    const s = normalizeDateOnly(startDate);
    const e = normalizeDateOnly(endDate);
    if (e < s) errors.endDate = "endDate must be >= startDate";
  }

  if (Object.keys(errors).length) throw new HttpError(400, "Validation error", errors);

  return {
    name,
    clientName,
    status,
    startDate,
    endDate: endDate ?? null,
    description: description ?? null,
  };
}

export function parseAndValidateListQuery(query) {
  const q = query && typeof query === "object" ? query : {};
  const status = q.status ? toTrimmedString(q.status) : null;
  const search = q.search ? toTrimmedString(q.search) : null;
  const sortBy = q.sortBy ? toTrimmedString(q.sortBy) : "createdAt";
  const sortOrder = q.sortOrder ? toTrimmedString(q.sortOrder) : "desc";

  const errors = {};
  if (status && !STATUSES.includes(status)) errors.status = `status must be one of: ${STATUSES.join(", ")}`;
  if (sortBy && !["createdAt", "startDate"].includes(sortBy)) errors.sortBy = "sortBy must be createdAt or startDate";
  if (sortOrder && !["asc", "desc"].includes(sortOrder)) errors.sortOrder = "sortOrder must be asc or desc";

  if (Object.keys(errors).length) throw new HttpError(400, "Validation error", errors);

  return { status, search, sortBy, sortOrder };
}

export function parseAndValidateStatusPatch(body) {
  if (!body || typeof body !== "object") throw new HttpError(400, "Invalid JSON body");
  const status = toTrimmedString(body.status);
  if (!status) throw new HttpError(400, "Validation error", { status: "status is required" });
  if (!STATUSES.includes(status)) {
    throw new HttpError(400, "Validation error", { status: `status must be one of: ${STATUSES.join(", ")}` });
  }
  return { status };
}

export function validNextStatuses(from) {
  switch (from) {
    case "active":
      return ["on_hold", "completed"];
    case "on_hold":
      return ["active", "completed"];
    case "completed":
      return [];
    default:
      return [];
  }
}

function toTrimmedString(v) {
  if (typeof v !== "string") return "";
  return v.trim();
}

