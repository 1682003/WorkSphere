import { Router } from "express";
import { randomUUID } from "node:crypto";
import { authenticate } from "../middleware/auth.js";
import { sendEmail } from "../integrations/email/email.service.js";
import {
  uploadObject,
  createDownloadUrl,
} from "../integrations/storage/storage.service.js";
import db from "../database/db.js";

const router = Router();

router.use(authenticate);

router.post("/email", async (req, res) => {
  try {
    const { to, subject, html } = req.body || {};

    if (
      typeof to !== "string" ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to) ||
      typeof subject !== "string" ||
      !subject.trim() ||
      subject.length > 200 ||
      typeof html !== "string" ||
      !html.trim() ||
      html.length > 20000
    ) {
      res.status(400).json({
        success: false,
        message: "Invalid email input.",
      });
      return;
    }

    const result = await sendEmail(to, subject, html);

    res.status(200).json({
      success: true,
      message: "Email sent.",
      data: { id: result.id },
    });
  } catch {
    res.status(502).json({
      success: false,
      message: "Email delivery failed or provider is unavailable.",
    });
  }
});

router.post("/storage", async (req, res) => {
  try {
    const contentType = req.headers["content-type"] || "";
    const filename = req.headers["x-file-name"];

    if (
      !contentType.startsWith("application/octet-stream") &&
      !contentType.startsWith("image/")
    ) {
      res.status(415).json({
        success: false,
        message: "Unsupported file content type.",
      });
      return;
    }

    if (
      typeof filename !== "string" ||
      !filename.trim() ||
      filename.length > 255 ||
      /[/\\]/.test(filename)
    ) {
      res.status(400).json({
        success: false,
        message: "Invalid filename.",
      });
      return;
    }

    const content = Buffer.isBuffer(req.body) ? req.body : Buffer.alloc(0);

    if (!content.length || content.length > 5 * 1024 * 1024) {
      res.status(400).json({
        success: false,
        message: "File must be between 1 byte and 5 MB.",
      });
      return;
    }

    const uploaded = await uploadObject(content, contentType, filename);

    const result = db.prepare(`
      INSERT INTO stored_files
      (owner_email, object_key, filename, content_type, size)
      VALUES (?, ?, ?, ?, ?)
    `).run(
      req.user!.email,
      uploaded.key,
      filename,
      contentType,
      content.length
    );

    res.status(201).json({
      success: true,
      data: {
        id: Number(result.lastInsertRowid),
        filename,
        size: content.length,
      },
    });
  } catch {
    res.status(502).json({
      success: false,
      message: "File storage operation failed.",
    });
  }
});

router.get("/storage/:id/download", async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isSafeInteger(id) || id < 1) {
      res.status(400).json({
        success: false,
        message: "Invalid file ID.",
      });
      return;
    }

    const file = db.prepare(`
      SELECT object_key, filename
      FROM stored_files
      WHERE id = ? AND owner_email = ?
    `).get(id, req.user!.email) as {
      object_key: string;
      filename: string;
    } | undefined;

    if (!file) {
      res.status(404).json({
        success: false,
        message: "File not found.",
      });
      return;
    }

    const url = await createDownloadUrl(file.object_key);

    res.json({
      success: true,
      data: { url, filename: file.filename },
    });
  } catch {
    res.status(502).json({
      success: false,
      message: "Unable to create download link.",
    });
  }
});

export default router;
