import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import swaggerUi from "swagger-ui-express";
import { openApiSpec } from "./api-docs.js";
import { apiRateLimiter } from "./middleware/rate-limit.js";
import authRoutes from "./routes/auth.routes.js";
import organizationRoutes from "./routes/organization.routes.js";
import invitationRoutes from "./routes/invitation.routes.js";
import teamRoutes from "./routes/team.routes.js";
import projectRoutes from "./routes/project.routes.js";
import milestoneRoutes from "./routes/milestone.routes.js";
import taskRoutes from "./routes/task.routes.js";
import commentRoutes from "./routes/comment.routes.js";
import activityRoutes from "./routes/activity.routes.js";
import notificationRoutes from "./routes/notification.routes.js";
import jobRoutes from "./routes/job.routes.js";
import integrationRoutes from "./routes/integration.routes.js";
import inboundWebhookRoutes from "./routes/inbound-webhook.routes.js";

const app = express();

app.use(cors({
  origin: "http://localhost:3000",
  credentials: true,
}));

app.get("/api-docs.json", (_req, res) => {
  res.json(openApiSpec);
});

app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(openApiSpec));

app.use("/api/v1", apiRateLimiter);

// Raw webhook body must be read before express.json().
app.use("/api/v1/inbound-webhooks", inboundWebhookRoutes);

app.use(express.json({ limit: "1mb" }));
app.use("/api/v1/integrations/storage", express.raw({ type: ["application/octet-stream", "image/*"], limit: "5mb" }));
app.use(cookieParser());

app.get("/api/v1/health", (_req, res) => {
  res.json({
    success: true,
    message: "WorkSphere API is running.",
    version: "1.0.0",
  });
});

app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/organizations", organizationRoutes);
app.use("/api/v1/invitations", invitationRoutes);
app.use("/api/v1/teams", teamRoutes);
app.use("/api/v1/projects", projectRoutes);
app.use("/api/v1/projects", milestoneRoutes);
app.use("/api/v1/projects", taskRoutes);
app.use("/api/v1/projects", commentRoutes);
app.use("/api/v1/projects", activityRoutes);

app.use("/api/v1/notifications", notificationRoutes);
app.use("/api/v1/jobs", jobRoutes);
app.use("/api/v1/integrations", integrationRoutes);

app.use((_req, res) => {
  res.status(404).json({
    success: false,
    message: "API endpoint not found.",
  });
});

app.use((
  error: unknown,
  _req: express.Request,
  res: express.Response,
  _next: express.NextFunction
) => {
  console.error("API error:", error instanceof Error ? error.message : "Unknown error");

  res.status(500).json({
    success: false,
    message: "Internal server error.",
  });
});

export default app;
