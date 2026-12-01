import { z } from "zod";

export const taskSchema = z.object({
  title: z.string().trim().min(2).max(200),
  description: z.string().trim().max(2000).default(""),
  assignedTo: z.string().trim().email().optional(),
  milestoneId: z.number().int().positive().optional(),
  priority: z.enum(["low", "medium", "high"]).default("medium"),
  dueDate: z.string().date().optional(),
});

export const taskStatusSchema = z.object({
  status: z.enum(["todo", "in_progress", "completed"]),
});
