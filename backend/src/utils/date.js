export function isIsoDateOnly(s) {
  return typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(`${s}T00:00:00Z`));
}

export function isIsoDateTime(s) {
  return typeof s === "string" && !Number.isNaN(Date.parse(s));
}

export function normalizeDateOnly(s) {
  // returns YYYY-MM-DD (already validated) so lexical compare works
  if (!isIsoDateOnly(s)) return "";
  return s;
}

