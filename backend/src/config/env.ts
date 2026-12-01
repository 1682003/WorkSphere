import "dotenv/config";

const port = Number(process.env.PORT || 4000);
const authSecret = process.env.AUTH_SECRET;
const databasePath = process.env.DB_PATH;

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error("Invalid PORT configuration.");
}

if (!authSecret || authSecret.length < 32) {
  throw new Error("AUTH_SECRET must contain at least 32 characters.");
}

if (!databasePath) {
  throw new Error("DB_PATH is required.");
}

export const env = {
  port,
  authSecret,
  databasePath,
};
