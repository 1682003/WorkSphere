import { Router } from "express";
import * as controller from "../controllers/team.controller.js";
import { authenticate, authorize } from "../middleware/auth.js";
import { organizationAccess } from "../middleware/organization-access.js";
import { teamAccess } from "../middleware/team-access.js";
import { validate } from "../middleware/validate.js";
import { teamSchema, teamMemberSchema } from "../validators/team.validator.js";

const router = Router();

router.use(authenticate);

router.get("/organizations/:organizationId", organizationAccess, controller.list);

router.post(
  "/organizations/:organizationId",
  organizationAccess,
  authorize("platform_admin", "organization_owner", "project_manager"),
  validate(teamSchema),
  controller.create
);

router.get("/:teamId/members", teamAccess, controller.members);

router.post(
  "/:teamId/members",
  teamAccess,
  authorize("platform_admin", "organization_owner", "project_manager"),
  validate(teamMemberSchema),
  controller.addMember
);

export default router;
