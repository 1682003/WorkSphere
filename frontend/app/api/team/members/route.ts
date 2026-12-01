import { NextResponse } from "next/server";
import { apiGuard } from "@/lib/api-guard";
import { getAssignableMembers } from "@/lib/auth";

const managers = [
    "platform_admin",
    "organization_owner",
    "project_manager",
] as const;

export async function GET() {
    const denied = await apiGuard([...managers]);
    if (denied) return denied;

    try {
        const members = getAssignableMembers();

        return NextResponse.json({ members });
    } catch {
        return NextResponse.json(
            { error: "Unable to fetch team members." },
            { status: 500 }
        );
    }
}