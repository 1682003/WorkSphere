import rateLimit from "express-rate-limit";

export function createApiRateLimiter(
  windowMs = 15 * 60 * 1000,
  limit = 300
) {
  return rateLimit({
    windowMs,
    limit,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: {
      success: false,
      message: "Too many requests. Please try again later."
    }
  });
}

const configuredWindow = Number(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000;
const configuredLimit = Number(process.env.RATE_LIMIT_MAX) || 300;

export const apiRateLimiter = createApiRateLimiter(
  configuredWindow,
  configuredLimit
);
