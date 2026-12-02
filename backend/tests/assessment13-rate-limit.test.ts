import express from "express";
import request from "supertest";
import { describe, expect, it } from "vitest";
import { createApiRateLimiter } from "../src/middleware/rate-limit.js";

describe("Assessment 13 - API rate limiting", () => {
  it("returns HTTP 429 after the configured request limit", async () => {
    const app = express();
    app.use("/limited", createApiRateLimiter(60000, 2));
    app.get("/limited", (_req, res) => res.json({ success: true }));

    const first = await request(app).get("/limited");
    const second = await request(app).get("/limited");
    const third = await request(app).get("/limited");

    expect(first.status).toBe(200);
    expect(second.status).toBe(200);
    expect(third.status).toBe(429);
    expect(third.body.success).toBe(false);
    expect(third.body.message).toContain("Too many requests");
  });
});
