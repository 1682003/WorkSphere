import { NextRequest, NextResponse } from "next/server";
import db from "@/lib/db";
import { apiGuard } from "@/lib/api-guard";
import { getCurrentUser, getAssignableMembers } from "@/lib/auth";
import { taskUpdateSchema } from "@/lib/validation";

const managers = [
    "platform_admin",
    "organization_owner",
    "project_manager",
] as const;

type Context = {
    params: Promise<{ id: string }>;
};

export async function GET(
    _request: NextRequest,
    context: Context
) {
    const denied = await apiGuard();
    if (denied) return denied;

    const user = await getCurrentUser();

    if (!user) {
        return NextResponse.json(
            { error: "Authentication required." },
            { status: 401 }
        );
    }

    const { id } = await context.params;
    const taskId = Number(id);

    if (!Number.isSafeInteger(taskId) || taskId <= 0) {
        return NextResponse.json(
            { error: "Invalid task ID." },
            { status: 400 }
        );
    }

    const task = db.prepare(
        "SELECT * FROM tasks WHERE id = ?"
    ).get(taskId) as
        | { id: number; assigned_to: string | null }
        | undefined;

    if (!task) {
        return NextResponse.json(
            { error: "Task not found." },
            { status: 404 }
        );
    }

    const isManager = managers.includes(
        user.role as typeof managers[number]
    );

    if (!isManager && task.assigned_to !== user.email) {
        return NextResponse.json(
            { error: "You cannot access this task." },
            { status: 403 }
        );
    }

    return NextResponse.json({ task });
}

export async function PATCH(
    request: NextRequest,
    context: Context
) {
    const denied = await apiGuard();
    if (denied) return denied;

    try {
        const user = await getCurrentUser();

        if (!user) {
            return NextResponse.json(
                { error: "Authentication required." },
                { status: 401 }
            );
        }

        const { id } = await context.params;
        const taskId = Number(id);

        if (!Number.isSafeInteger(taskId) || taskId <= 0) {
            return NextResponse.json(
                { error: "Invalid task ID." },
                { status: 400 }
            );
        }

        const existing = db.prepare(
            "SELECT * FROM tasks WHERE id = ?"
        ).get(taskId) as
            | { id: number; assigned_to: string | null }
            | undefined;

        if (!existing) {
            return NextResponse.json(
                { error: "Task not found." },
                { status: 404 }
            );
        }

        const isManager = managers.includes(
            user.role as typeof managers[number]
        );

        if (!isManager && existing.assigned_to !== user.email) {
            return NextResponse.json(
                { error: "You cannot update this task." },
                { status: 403 }
            );
        }

        let body: unknown;

        try {
            body = await request.json();
        } catch {
            return NextResponse.json(
                { error: "Invalid JSON body." },
                { status: 400 }
            );
        }

        const result = taskUpdateSchema.safeParse(body);

        if (!result.success || Object.keys(result.data).length === 0) {
            return NextResponse.json(
                { error: "Invalid or empty update data." },
                { status: 400 }
            );
        }

        const fields = result.data;

        // Members can update only the status of their own tasks.
        if (!isManager) {
            if (
                Object.keys(fields).some((field) => field !== "status") ||
                !fields.status
            ) {
                return NextResponse.json(
                    { error: "Members can only update their own task status." },
                    { status: 403 }
                );
            }
        }

        if (fields.project) {
            const projectExists = db.prepare(
                "SELECT id FROM projects WHERE name = ?"
            ).get(fields.project);

            if (!projectExists) {
                return NextResponse.json(
                    { error: "The specified project does not exist." },
                    { status: 400 }
                );
            }
        }

        if (
            fields.assignedTo &&
            !getAssignableMembers().some(
                (member) =>
                    member.email === fields.assignedTo?.toLowerCase()
            )
        ) {
            return NextResponse.json(
                { error: "The selected assignee is not a valid team member." },
                { status: 400 }
            );
        }

        const updates: Record<string, unknown> = {};

        if (fields.title !== undefined) updates.title = fields.title;
        if (fields.project !== undefined) updates.project = fields.project;
        if (fields.priority !== undefined) updates.priority = fields.priority;
        if (fields.status !== undefined) updates.status = fields.status;

        if (fields.assignedTo !== undefined) {
            updates.assigned_to = fields.assignedTo?.toLowerCase() ?? null;
        }

        const columns = Object.keys(updates);

        const query = `
            UPDATE tasks
            SET ${columns.map((field) => `${field} = ?`).join(", ")}
            WHERE id = ?
        `;

        db.prepare(query).run(
            ...Object.values(updates),
            taskId
        );

        const task = db.prepare(
            "SELECT * FROM tasks WHERE id = ?"
        ).get(taskId);

        return NextResponse.json({
            message: "Task updated successfully.",
            task,
        });
    } catch {
        return NextResponse.json(
            { error: "Unable to update task." },
            { status: 500 }
        );
    }
}

export async function DELETE(
    _request: NextRequest,
    context: Context
) {
    const denied = await apiGuard([...managers]);
    if (denied) return denied;

    try {
        const { id } = await context.params;
        const taskId = Number(id);

        if (!Number.isSafeInteger(taskId) || taskId <= 0) {
            return NextResponse.json(
                { error: "Invalid task ID." },
                { status: 400 }
            );
        }

        const result = db.prepare(
            "DELETE FROM tasks WHERE id = ?"
        ).run(taskId);

        if (result.changes === 0) {
            return NextResponse.json(
                { error: "Task not found." },
                { status: 404 }
            );
        }

        return NextResponse.json({
            message: "Task deleted successfully.",
        });
    } catch {
        return NextResponse.json(
            { error: "Unable to delete task." },
            { status: 500 }
        );
    }
}