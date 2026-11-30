import { NextRequest, NextResponse } from "next/server";
import db from "@/lib/db";
import { apiGuard } from "@/lib/api-guard";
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
    ).get(taskId);

    if (!task) {
        return NextResponse.json(
            { error: "Task not found." },
            { status: 404 }
        );
    }

    return NextResponse.json({ task });
}

export async function PATCH(
    request: NextRequest,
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

        const existing = db.prepare(
            "SELECT id FROM tasks WHERE id = ?"
        ).get(taskId);

        if (!existing) {
            return NextResponse.json(
                { error: "Task not found." },
                { status: 404 }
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

        const updates = Object.keys(fields);

        const query = `
            UPDATE tasks
            SET ${updates.map((field) => `${field} = ?`).join(", ")}
            WHERE id = ?
        `;

        db.prepare(query).run(
            ...Object.values(fields),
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
