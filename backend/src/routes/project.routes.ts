import { Router } from "express";
import * as controller from "../controllers/project.controller.js";
import { authenticate, authorize } from "../middleware/auth.js";
import { organizationAccess } from "../middleware/organization-access.js";
import { projectAccess } from "../middleware/project-access.js";
import { validate } from "../middleware/validate.js";
import { projectSchema, projectUpdateSchema } from "../validators/project.validator.js";

const router = Router();

router.use(authenticate);

router.get("/organizations/:organizationId", organizationAccess, controller.list);

router.post(
  "/organizations/:organizationId",
  organizationAccess,
  authorize("platform_admin", "organization_owner", "project_manager"),
  validate(projectSchema),
  controller.create
);

router.patch(
  "/:projectId",
  projectAccess,
  authorize("platform_admin", "organization_owner", "project_manager"),
  validate(projectUpdateSchema),
  controller.update
);

router.delete(
  "/:projectId",
  projectAccess,
  authorize("platform_admin", "organization_owner"),
  controller.remove
);

export default router;
