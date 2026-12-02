import { Router } from "express";
import express from "express";
import {
  verifyWebhookSignature,
  processIncomingEvent,
} from "../integrations/webhooks/webhook.service.js";

const router = Router();

router.post(
  "/:provider",
  express.raw({ type: "application/json", limit: "256kb" }),
  (req, res) => {
    const provider = req.params.provider;
    const eventId = req.header("X-Event-Id") || "";
    const signature = req.header("X-Webhook-Signature") || "";

    if (!/^[a-zA-Z0-9_-]{1,50}$/.test(provider)) {
      res.status(400).json({
        success: false,
        message: "Invalid provider.",
      });
      return;
    }

    if (!eventId || eventId.length > 200) {
      res.status(400).json({
        success: false,
        message: "Invalid event ID.",
      });
      return;
    }

    const body = Buffer.isBuffer(req.body) ? req.body : Buffer.alloc(0);

    if (!body.length || !verifyWebhookSignature(body, signature)) {
      res.status(401).json({
        success: false,
        message: "Invalid webhook signature.",
      });
      return;
    }

    try {
      JSON.parse(body.toString("utf8"));

      const accepted = processIncomingEvent(provider, eventId, body);

      res.status(200).json({
        success: true,
        duplicate: !accepted,
        message: accepted ? "Event accepted." : "Duplicate event ignored.",
      });
    } catch {
      res.status(400).json({
        success: false,
        message: "Invalid webhook payload.",
      });
    }
  }
);

export default router;
