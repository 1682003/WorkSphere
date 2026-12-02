import "./database/schema.js";
import app from "./app.js";
import { env } from "./config/env.js";
import db from "./database/db.js";
import { createServer } from "node:http";
import { initializeRealtime, closeRealtime } from "./realtime/socket.js";
import { startWorker, stopWorker } from "./jobs/worker.js";

const server = createServer(app);

initializeRealtime(server);
startWorker();

server.listen(env.port, () => {
  console.log(`WorkSphere API running at http://localhost:${env.port}`);
  console.log("SQLite database connected successfully.");
});

let shuttingDown = false;

async function shutdown() {
  if (shuttingDown) return;

  shuttingDown = true;
  console.log("Shutting down WorkSphere...");

  const forceExit = setTimeout(() => {
    console.error("Forced shutdown after timeout.");
    process.exit(1);
  }, 10000);

  forceExit.unref();

  try {
    await stopWorker();
    await closeRealtime();
    db.close();

    clearTimeout(forceExit);
    console.log("WorkSphere shutdown complete.");
    process.exit(0);
  } catch (error) {
    console.error("Shutdown failed:", error);
    process.exit(1);
  }
}

process.on("SIGINT", () => void shutdown());
process.on("SIGTERM", () => void shutdown());
