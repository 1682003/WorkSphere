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
  expectedVersion: z.number().int().positive(),
}).refine(
  data => ["name", "description", "priority"].some(
    field => data[field as keyof typeof data] !== undefined
  ),
  { message: "At least one project field is required." }
);
