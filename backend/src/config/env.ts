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
  resendApiKey: process.env.RESEND_API_KEY || "",
  emailFrom: process.env.EMAIL_FROM || "WorkSphere <onboarding@resend.dev>",
  awsRegion: process.env.AWS_REGION || "ap-south-1",
  awsAccessKeyId: process.env.AWS_ACCESS_KEY_ID || "",
  awsSecretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || "",
  s3BucketName: process.env.S3_BUCKET_NAME || "",
  inboundWebhookSecret: process.env.INBOUND_WEBHOOK_SECRET || "",
};
