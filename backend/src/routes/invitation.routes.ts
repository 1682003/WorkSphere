import { Router } from "express";
import * as controller from "../controllers/invitation.controller.js";
import { authenticate, authorize } from "../middleware/auth.js";
import { organizationAccess } from "../middleware/organization-access.js";
import { validate } from "../middleware/validate.js";
import { invitationSchema } from "../validators/invitation.validator.js";

const router = Router();

router.post(
  "/:organizationId",
  authenticate,
  organizationAccess,
  authorize("platform_admin", "organization_owner"),
  validate(invitationSchema),
  controller.create
);

router.get(
  "/:organizationId",
  authenticate,
  organizationAccess,
  authorize("platform_admin", "organization_owner"),
  controller.list
);

router.post(
  "/accept",
  authenticate,
  controller.accept
);

export default router;
