import { NextRequest, NextResponse } from "next/server";
import db from "@/lib/db";
import { apiGuard } from "@/lib/api-guard";
import { projectUpdateSchema } from "@/lib/validation";

const managers = [
    "platform_admin",
    "organization_owner",
    "project_manager",
] as const;

type Context = {
    params: Promise<{ id: string }>;
};

type ExistingProject = {
    id: number;
    version: number;
    name: string;
};

export async function GET(
    _request: NextRequest,
    context: Context
) {
    const denied = await apiGuard();
    if (denied) return denied;

    const { id } = await context.params;
    const projectId = Number(id);

    if (!Number.isSafeInteger(projectId) || projectId <= 0) {
        return NextResponse.json(
            { error: "Invalid project ID." },
            { status: 400 }
        );
    }

    const project = db.prepare(
        "SELECT * FROM projects WHERE id = ?"
    ).get(projectId);

    if (!project) {
        return NextResponse.json(
            { error: "Project not found." },
            { status: 404 }
        );
    }

    return NextResponse.json({ project });
}

export async function PATCH(
    request: NextRequest,
    context: Context
) {
    const denied = await apiGuard([...managers]);
    if (denied) return denied;

    try {
        const { id } = await context.params;
        const projectId = Number(id);

        if (!Number.isSafeInteger(projectId) || projectId <= 0) {
            return NextResponse.json(
                { error: "Invalid project ID." },
                { status: 400 }
            );
        }

        const existing = db.prepare(
            "SELECT id, version FROM projects WHERE id = ?"
        ).get(projectId) as ExistingProject | undefined;

        if (!existing) {
            return NextResponse.json(
                { error: "Project not found." },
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

        const result = projectUpdateSchema.safeParse(body);

        if (!result.success || !result.data) {
            return NextResponse.json(
                { error: "Invalid update data." },
                { status: 400 }
            );
        }

        const { expectedVersion, ...fields } = result.data;

        if (Object.keys(fields).length === 0) {
            return NextResponse.json(
                { error: "Empty update data." },
                { status: 400 }
            );
        }

        const updates = Object.keys(fields);

        const query = `
            UPDATE projects
            SET ${updates.map((field) => `${field} = ?`).join(", ")},
                version = version + 1
            WHERE id = ? AND version = ?
        `;

        const updateResult = db.prepare(query).run(
            ...Object.values(fields),
            projectId,
            expectedVersion
        );

        if (updateResult.changes !== 1) {
            return NextResponse.json(
                {
                    error: "Project was modified by another user. Reload and try again.",
                },
                { status: 409 }
            );
        }

        const project = db.prepare(
            "SELECT * FROM projects WHERE id = ?"
        ).get(projectId);

        return NextResponse.json({
            message: "Project updated successfully.",
            project,
        });
    } catch {
        return NextResponse.json(
            { error: "Unable to update project." },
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
        const projectId = Number(id);

        if (!Number.isSafeInteger(projectId) || projectId <= 0) {
            return NextResponse.json(
                { error: "Invalid project ID." },
                { status: 400 }
            );
        }

        const project = db.prepare(
            "SELECT name FROM projects WHERE id = ?"
        ).get(projectId) as { name: string } | undefined;

        if (!project) {
            return NextResponse.json(
                { error: "Project not found." },
                { status: 404 }
            );
        }

        const taskCount = db.prepare(
            "SELECT COUNT(*) AS count FROM tasks WHERE project = ?"
        ).get(project.name) as { count: number };

        if (taskCount.count > 0) {
            return NextResponse.json(
                { error: "Cannot delete a project that still has tasks." },
                { status: 409 }
            );
        }

        db.prepare(
            "DELETE FROM projects WHERE id = ?"
        ).run(projectId);

        return NextResponse.json({
            message: "Project deleted successfully.",
        });
    } catch {
        return NextResponse.json(
            { error: "Unable to delete project." },
            { status: 500 }
        );
    }
}