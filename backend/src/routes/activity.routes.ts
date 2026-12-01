import { Router } from "express";
import { authenticate } from "../middleware/auth.js";
import { projectAccess } from "../middleware/project-access.js";
import { getProjectActivityController } from "../controllers/activity.controller.js";

const router = Router();

router.use(authenticate, projectAccess);
router.get("/:projectId/activity", getProjectActivityController);

export default router;
