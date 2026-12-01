import { z } from "zod";

export const organizationSchema = z.object({
  name: z.string().trim().min(2).max(120),
  slug: z.string()
    .trim()
    .min(3)
    .max(100)
    .regex(/^[a-z0-9-]+$/),
  ownerUserId: z.number().int().positive(),
});

export const projectSchema = z.object({
  organizationId: z.number().int().positive(),
  createdBy: z.number().int().positive(),
  name: z.string().trim().min(2).max(120),
  description: z.string().max(5000).default(""),
});

export const taskSchema = z.object({
  organizationId: z.number().int().positive(),
  projectId: z.number().int().positive(),
  title: z.string().trim().min(2).max(200),
  assignedTo: z.number().int().positive().optional(),
});