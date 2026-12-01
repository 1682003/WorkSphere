import { z } from "zod";

export const teamSchema = z.object({
  name: z.string().trim().min(2).max(100),
  description: z.string().trim().max(500).default(""),
});

export const teamMemberSchema = z.object({
  email: z.string().trim().email().max(254),
});
