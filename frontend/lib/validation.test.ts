import { describe, expect, it } from "vitest";
import {
  projectSchema,
  projectUpdateSchema,
  taskSchema,
  taskUpdateSchema,
} from "./validation";

describe("Project validation", () => {
  it("accepts valid project data", () => {
    const result = projectSchema.safeParse({
      name: "Website Redesign",
      description: "Redesign the company website",
      priority: "High",
    });

    expect(result.success).toBe(true);
  });

  it("rejects an empty project name", () => {
    expect(projectSchema.safeParse({
      name: "   ",
      description: "",
      priority: "Medium",
    }).success).toBe(false);
  });

  it("rejects project names longer than 100 characters", () => {
    expect(projectSchema.safeParse({
      name: "A".repeat(101),
    }).success).toBe(false);
  });

  it("rejects an invalid project priority", () => {
    expect(projectSchema.safeParse({
      name: "Test Project",
      priority: "Urgent",
    }).success).toBe(false);
  });

  it("applies default project values", () => {
    const result = projectSchema.safeParse({
      name: "Test Project",
    });

    expect(result.success).toBe(true);

    if (result.success) {
      expect(result.data.description).toBe("");
      expect(result.data.priority).toBe("Medium");
    }
  });

  it("rejects progress outside the 0-100 range", () => {
    expect(projectUpdateSchema.safeParse({
      progress: 120,
    }).success).toBe(false);
  });
});

describe("Task validation", () => {
  it("accepts valid task data", () => {
    expect(taskSchema.safeParse({
      title: "Complete homepage design",
      project: "Website Redesign",
      priority: "High",
      status: "In Progress",
    }).success).toBe(true);
  });

  it("rejects an empty task title", () => {
    expect(taskSchema.safeParse({
      title: " ",
      project: "Website Redesign",
    }).success).toBe(false);
  });

  it("rejects a task title longer than 150 characters", () => {
    expect(taskSchema.safeParse({
      title: "A".repeat(151),
      project: "Website Redesign",
    }).success).toBe(false);
  });

  it("rejects an empty project name", () => {
    expect(taskSchema.safeParse({
      title: "Test Task",
      project: " ",
    }).success).toBe(false);
  });

  it("rejects an invalid task status", () => {
    expect(taskSchema.safeParse({
      title: "Test Task",
      project: "Website Redesign",
      status: "Started",
    }).success).toBe(false);
  });

  it("applies default task values", () => {
    const result = taskSchema.safeParse({
      title: "Test Task",
      project: "Website Redesign",
    });

    expect(result.success).toBe(true);

    if (result.success) {
      expect(result.data.priority).toBe("Medium");
      expect(result.data.status).toBe("Pending");
    }
  });

  it("rejects an empty task update", () => {
    expect(taskUpdateSchema.safeParse({}).success).toBe(false);
  });

  it("rejects an invalid task update status", () => {
    expect(taskUpdateSchema.safeParse({
      status: "Done",
    }).success).toBe(false);
  });
});
