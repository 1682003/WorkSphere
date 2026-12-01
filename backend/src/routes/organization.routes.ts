import { Router } from "express";
import * as controller from "../controllers/organization.controller.js";
import { authenticate, authorize } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { organizationSchema } from "../validators/organization.validator.js";

const router = Router();

router.use(authenticate);

router.get("/", controller.list);

router.post(
  "/",
  authorize("platform_admin", "organization_owner"),
  validate(organizationSchema),
  controller.create
);

export default router;
