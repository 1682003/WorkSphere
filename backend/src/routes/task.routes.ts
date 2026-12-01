import { Router } from "express";
import * as controller from "../controllers/task.controller.js";
import { authenticate, authorize } from "../middleware/auth.js";
import { projectAccess } from "../middleware/project-access.js";
import { validate } from "../middleware/validate.js";
import { taskSchema, taskStatusSchema } from "../validators/task.validator.js";

const router = Router();

router.use(authenticate, projectAccess);

router.get("/:projectId/tasks", controller.list);

router.post(
  "/:projectId/tasks",
  authorize("platform_admin", "organization_owner", "project_manager"),
  validate(taskSchema),
  controller.create
);

router.patch(
  "/:projectId/tasks/:taskId/status",
  validate(taskStatusSchema),
  controller.updateStatus
);

export default router;
