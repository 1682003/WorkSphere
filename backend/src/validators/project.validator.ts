import { z } from "zod";

export const projectSchema = z.object({
  name: z.string().min(2).max(120),
  description: z.string().max(1000).default(""),
  priority: z.enum(["low", "medium", "high"]).default("medium"),
});

export const projectUpdateSchema = z.object({
  name: z.string().min(2).max(120).optional(),
  description: z.string().max(1000).optional(),
  priority: z.enum(["low", "medium", "high"]).optional(),
}).refine((data) => Object.keys(data).length > 0, {
  message: "At least one field is required",
});
