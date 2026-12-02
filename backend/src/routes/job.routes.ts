import { Router } from "express";
import { authenticate, authorize } from "../middleware/auth.js";
import { listDeadLetterJobs, retryDeadLetterJob } from "../jobs/queue.js";

const router = Router();

router.use(authenticate);
router.use(authorize("platform_admin"));

router.get("/dead-letter", (_req, res) => {
  res.json({ success: true, data: listDeadLetterJobs() });
});

router.post("/dead-letter/:id/retry", (req, res) => {
  const id = Number(req.params.id);

  if (!Number.isSafeInteger(id) || id < 1) {
    res.status(400).json({
      success: false,
      message: "Invalid dead-letter job ID."
    });
    return;
  }

  const retried = retryDeadLetterJob(id);

  if (!retried) {
    res.status(404).json({
      success: false,
      message: "Dead-letter job not found."
    });
    return;
  }

  res.json({ success: true, message: "Job queued for retry." });
});

export default router;
