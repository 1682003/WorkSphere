import { Router } from "express";
import db from "../database/db.js";
import { authenticate } from "../middleware/auth.js";

const router = Router();

router.use(authenticate);

router.get("/", (req, res) => {
  const rawPage = req.query.page ?? "1";
  const rawLimit = req.query.limit ?? "20";

  if (
    typeof rawPage !== "string" ||
    typeof rawLimit !== "string" ||
    !/^[1-9]\d*$/.test(rawPage) ||
    !/^[1-9]\d*$/.test(rawLimit)
  ) {
    res.status(400).json({
      success: false,
      message: "Page and limit must be positive integers."
    });
    return;
  }

  const page = Number(rawPage);
  const limit = Number(rawLimit);

  if (
    !Number.isSafeInteger(page) ||
    !Number.isSafeInteger(limit) ||
    limit > 100
  ) {
    res.status(400).json({
      success: false,
      message: "Page must be a positive integer and limit must be between 1 and 100."
    });
    return;
  }

  const offset = (page - 1) * limit;

  if (!Number.isSafeInteger(offset)) {
    res.status(400).json({
      success: false,
      message: "Requested page is too large."
    });
    return;
  }

  const email = req.user!.email;

  const totalResult = db.prepare(`
    SELECT COUNT(*) AS total
    FROM notifications
    WHERE recipient_email = ?
  `).get(email) as { total: number };

  const notifications = db.prepare(`
    SELECT id, event_type, message, entity_id, is_read, created_at
    FROM notifications
    WHERE recipient_email = ?
    ORDER BY id DESC
    LIMIT ? OFFSET ?
  `).all(email, limit, offset);

  const total = totalResult.total;

  res.json({
    success: true,
    data: notifications,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit)
    }
  });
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
    res.status(404).json({
      success: false,
      message: "Notification not found."
    });
    return;
  }

  res.json({ success: true, message: "Notification marked as read." });
});

export default router;
