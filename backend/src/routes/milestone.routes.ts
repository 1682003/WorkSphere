import { Router } from "express";
import * as controller from "../controllers/milestone.controller.js";
import { authenticate, authorize } from "../middleware/auth.js";
import { projectAccess } from "../middleware/project-access.js";
import { validate } from "../middleware/validate.js";
import { milestoneSchema } from "../validators/milestone.validator.js";

const router = Router();

router.use(authenticate, projectAccess);

router.get("/:projectId/milestones", controller.list);

router.post(
  "/:projectId/milestones",
  authorize("platform_admin", "organization_owner", "project_manager"),
  validate(milestoneSchema),
  controller.create
);

router.patch(
  "/:projectId/milestones/:milestoneId",
  authorize("platform_admin", "organization_owner", "project_manager"),
  validate(milestoneSchema.partial()),
  controller.update
);

router.delete(
  "/:projectId/milestones/:milestoneId",
  authorize("platform_admin", "organization_owner", "project_manager"),
  controller.remove
);

export default router;
