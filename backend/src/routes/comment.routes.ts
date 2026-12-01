import { Router } from "express";
import { authenticate } from "../middleware/auth.js";
import { projectAccess } from "../middleware/project-access.js";
import { validate } from "../middleware/validate.js";
import { commentSchema } from "../validators/comment.validator.js";
import {
  createCommentController,
  getCommentsController,
} from "../controllers/comment.controller.js";

const router = Router();

router.use(authenticate, projectAccess);
router.get("/:projectId/comments", getCommentsController);
router.post("/:projectId/comments", validate(commentSchema), createCommentController);

export default router;
