import "./database/schema.js";
import app from "./app.js";
import { env } from "./config/env.js";
import db from "./database/db.js";

const server = app.listen(env.port, () => {
  console.log(`WorkSphere API running at http://localhost:${env.port}`);
  console.log("SQLite database connected successfully.");
});

function shutdown() {
  server.close(() => {
    db.close();
    process.exit(0);
  });
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);

