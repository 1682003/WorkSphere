import { env } from "../../config/env.js";

export async function sendEmail(
  to: string,
  subject: string,
  html: string
) {
  if (!env.resendApiKey) {
    throw new Error("Email provider is not configured.");
  }

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env.resendApiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: env.emailFrom,
      to: [to],
      subject,
      html,
    }),
    signal: AbortSignal.timeout(10000),
  });

  if (!response.ok) {
    throw new Error("Email provider request failed.");
  }

  return response.json() as Promise<{ id: string }>;
}
