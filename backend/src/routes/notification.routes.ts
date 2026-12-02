import { Router } from "express";
import db from "../database/db.js";
import { authenticate } from "../middleware/auth.js";

const router = Router();

router.use(authenticate);

router.get("/", (req, res) => {
  const notifications = db.prepare(`
    SELECT id, event_type, message, entity_id, is_read, created_at
    FROM notifications
    WHERE recipient_email = ?
    ORDER BY id DESC
    LIMIT 100
  `).all(req.user!.email);

  res.json({ success: true, data: notifications });
});

router.patch("/:id/read", (req, res) => {
  const id = Number(req.params.id);

  if (!Number.isSafeInteger(id) || id < 1) {
    res.status(400).json({ success: false, message: "Invalid notification ID." });
    return;
  }

  const result = db.prepare(`
    UPDATE notifications
    SET is_read = 1
    WHERE id = ? AND recipient_email = ?
  `).run(id, req.user!.email);

  if (!result.changes) {
    res.status(404).json({ success: false, message: "Notification not found." });
    return;
  }

  res.json({ success: true, message: "Notification marked as read." });
});

export default router;
