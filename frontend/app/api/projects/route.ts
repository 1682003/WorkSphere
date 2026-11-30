import { NextRequest, NextResponse } from "next/server";
import db from "@/lib/db";
import { apiGuard } from "@/lib/api-guard";
import { projectSchema } from "@/lib/validation";


const managers = [
    "platform_admin",
    "organization_owner",
    "project_manager",
] as const;

export async function GET() {
    const denied = await apiGuard();
    if (denied) return denied;

    try {
        const projects = db.prepare(
            "SELECT * FROM projects ORDER BY id DESC"
        ).all();

        return NextResponse.json({ projects });
    } catch {
        return NextResponse.json(
            { error: "Unable to fetch projects." },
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
        const result = projectSchema.safeParse(body);

        if (!result.success) {
            return NextResponse.json(
                { error: "Invalid project data.", details: result.error.issues },
                { status: 400 }
            );
        }

        const { name, description, priority } = result.data;

        const insert = db.prepare(`
            INSERT INTO projects (name, description, priority)
            VALUES (?, ?, ?)
        `);

        const created = insert.run(name, description, priority);

        const project = db.prepare(
            "SELECT * FROM projects WHERE id = ?"
        ).get(created.lastInsertRowid);

        return NextResponse.json(
            { message: "Project created successfully.", project },
            { status: 201 }
        );
    } catch {
        return NextResponse.json(
            { error: "Unable to create project." },
            { status: 500 }
        );
    }
}
