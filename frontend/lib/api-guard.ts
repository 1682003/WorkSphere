import { NextResponse } from "next/server";
import { getCurrentUser, UserRole } from "./auth";

export async function apiGuard(allowedRoles?: UserRole[]) {
    const user = await getCurrentUser();

    if (!user) {
        return NextResponse.json(
            { error: "Authentication required." },
            { status: 401 }
        );
    }

    if (allowedRoles && !allowedRoles.includes(user.role)) {
        return NextResponse.json(
            { error: "You do not have permission to perform this action." },
            { status: 403 }
        );
    }

    return null;
}