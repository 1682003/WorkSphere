import { NextRequest, NextResponse } from "next/server";
import db from "@/lib/db";
import { apiGuard } from "@/lib/api-guard";
import { taskSchema } from "@/lib/validation";


const managers = [
    "platform_admin",
    "organization_owner",
    "project_manager",
] as const;

export async function GET() {
    const denied = await apiGuard();
    if (denied) return denied;

    try {
        const tasks = db.prepare(
            "SELECT * FROM tasks ORDER BY id DESC"
        ).all();

        return NextResponse.json({ tasks });
    } catch {
        return NextResponse.json(
            { error: "Unable to fetch tasks." },
            { status: 500 }
        );
    }
}

export async function POST(request: NextRequest) {
    const denied = await apiGuard([...managers]);
    if (denied) return denied;

    try {
        let body: unknown;

        try {
            body = await request.json();
        } catch {
            return NextResponse.json(
                { error: "Invalid JSON body." },
                { status: 400 }
            );
        }
        const result = taskSchema.safeParse(body);

        if (!result.success) {
            return NextResponse.json(
                { error: "Invalid task data.", details: result.error.issues },
                { status: 400 }
            );
        }

        const { title, project, priority, status } = result.data;

        const projectExists = db.prepare(
            "SELECT id FROM projects WHERE name = ?"
        ).get(project);

        if (!projectExists) {
            return NextResponse.json(
                { error: "The specified project does not exist." },
                { status: 400 }
            );
        }

        const created = db.prepare(`
            INSERT INTO tasks (title, project, priority, status)
            VALUES (?, ?, ?, ?)
        `).run(title, project, priority, status);

        const task = db.prepare(
            "SELECT * FROM tasks WHERE id = ?"
        ).get(created.lastInsertRowid);

        return NextResponse.json(
            { message: "Task created successfully.", task },
            { status: 201 }
        );
    } catch {
        return NextResponse.json(
            { error: "Unable to create task." },
            { status: 500 }
        );
    }
}
