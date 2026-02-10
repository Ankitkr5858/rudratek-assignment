import { promises as fs } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_DIR = path.resolve(__dirname, "../../data");
const DATA_FILE = path.resolve(DATA_DIR, "projects.json");

// Simple write serialization to avoid concurrent clobbers (single-process dev server)
let writeChain = Promise.resolve();

export async function insert(project) {
  return withWriteLock(async () => {
    const db = await readDb();
    db.projects.push(project);
    await writeDb(db);
  });
}

export async function update(project) {
  return withWriteLock(async () => {
    const db = await readDb();
    const idx = db.projects.findIndex((p) => p.id === project.id);
    if (idx === -1) return false;
    db.projects[idx] = project;
    await writeDb(db);
    return true;
  });
}

export async function getById(id) {
  const db = await readDb();
  return db.projects.find((p) => p.id === id) ?? null;
}

export async function listActive() {
  const db = await readDb();
  return db.projects.filter((p) => !p.deletedAt);
}

async function withWriteLock(fn) {
  writeChain = writeChain.then(fn, fn);
  return writeChain;
}

async function readDb() {
  await fs.mkdir(DATA_DIR, { recursive: true });
  try {
    const raw = await fs.readFile(DATA_FILE, "utf-8");
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || !Array.isArray(parsed.projects)) {
      return { projects: [] };
    }
    return parsed;
  } catch (err) {
    if (err && (err.code === "ENOENT" || err.code === "ENOTDIR")) return { projects: [] };
    throw err;
  }
}

async function writeDb(db) {
  const tmp = `${DATA_FILE}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(db, null, 2), "utf-8");
  await fs.rename(tmp, DATA_FILE);
}

