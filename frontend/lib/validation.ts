import { z } from "zod";

export const projectSchema = z.object({
    name: z.string().trim().min(1).max(100),
    description: z.string().trim().max(500).default(""),
    priority: z.enum(["Low", "Medium", "High"]).default("Medium"),
});

export const projectUpdateSchema = z.object({
    name: z.string().trim().min(1).max(100).optional(),
    description: z.string().trim().max(500).optional(),
    status: z.enum(["Not Started", "In Progress", "Completed"]).optional(),
    priority: z.enum(["Low", "Medium", "High"]).optional(),
    progress: z.number().int().min(0).max(100).optional(),
    expectedVersion: z.number().int().positive(),
});

const assignedToSchema = z
    .string()
    .trim()
    .email()
    .max(254)
    .nullable();

export const taskSchema = z.object({
    title: z.string().trim().min(1).max(150),
    project: z.string().trim().min(1).max(100),
    priority: z.enum(["Low", "Medium", "High"]).default("Medium"),
    status: z.enum(["Pending", "In Progress", "Completed"]).default("Pending"),
    assignedTo: assignedToSchema.optional().default(null),
});

export const taskUpdateSchema = z.object({
    title: z.string().trim().min(1).max(150).optional(),
    project: z.string().trim().min(1).max(100).optional(),
    priority: z.enum(["Low", "Medium", "High"]).optional(),
    status: z.enum(["Pending", "In Progress", "Completed"]).optional(),
    assignedTo: assignedToSchema.optional(),
    expectedVersion: z.number().int().positive(),
});