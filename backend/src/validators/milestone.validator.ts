import { z } from "zod";

export const milestoneSchema = z.object({
  name: z.string().trim().min(2).max(120),
  description: z.string().trim().max(1000).default(""),
  dueDate: z.string().date().optional(),
  status: z.enum(["pending", "in_progress", "completed"]).default("pending"),
});
