import {
  createHmac,
  timingSafeEqual,
  createHash,
} from "node:crypto";

import db from "../../database/db.js";
import { env } from "../../config/env.js";

export function verifyWebhookSignature(
  body: Buffer,
  signature: string
): boolean {
  if (!env.inboundWebhookSecret || !signature) return false;

  const expected = createHmac(
    "sha256",
    env.inboundWebhookSecret
  ).update(body).digest("hex");

  const supplied = signature.replace(/^sha256=/, "");

  if (!/^[a-f0-9]{64}$/i.test(supplied)) return false;

  const expectedBuffer = Buffer.from(expected, "hex");
  const suppliedBuffer = Buffer.from(supplied, "hex");

  return timingSafeEqual(expectedBuffer, suppliedBuffer);
}

export function processIncomingEvent(
  provider: string,
  eventId: string,
  body: Buffer
) {
  const payloadHash = createHash("sha256").update(body).digest("hex");

  return db.transaction(() => {
    const result = db.prepare(`
      INSERT OR IGNORE INTO integration_events
      (provider, event_id, payload_hash)
      VALUES (?, ?, ?)
    `).run(provider, eventId, payloadHash);

    return result.changes === 1;
  })();
}
