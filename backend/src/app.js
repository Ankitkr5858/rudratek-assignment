import express from "express";
import cors from "cors";
import { projectsRouter } from "./routes/projects.routes.js";
import { HttpError, isHttpError } from "./utils/httpErrors.js";

export const app = express();

app.use(
  cors({
    origin: process.env.CORS_ORIGIN ? process.env.CORS_ORIGIN.split(",") : true,
  }),
);
app.use(express.json({ limit: "1mb" }));

// Handle invalid JSON bodies
// eslint-disable-next-line no-unused-vars
app.use((err, _req, _res, next) => {
  if (err instanceof SyntaxError && "body" in err) {
    next(new HttpError(400, "Invalid JSON body"));
    return;
  }
  next(err);
});

app.get("/health", (_req, res) => {
  res.json({ ok: true });
});

app.use("/projects", projectsRouter);

// 404
app.use((_req, _res, next) => {
  next(new HttpError(404, "Not Found"));
});

// Error handler
// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
  if (isHttpError(err)) {
    res.status(err.status).json({ error: err.message, details: err.details ?? null });
    return;
  }

  // eslint-disable-next-line no-console
  console.error(err);
  res.status(500).json({ error: "Internal Server Error" });
});

