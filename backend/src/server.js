import { createServer } from "node:http";
import { app } from "./app.js";

const PORT = process.env.PORT ? Number(process.env.PORT) : 3001;

const server = createServer(app);
server.listen(PORT, () => {
  // eslint-disable-next-line no-console
  console.log(`Backend listening on http://localhost:${PORT}`);
});

