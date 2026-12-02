import { NextResponse } from "next/server";
import { refreshSession } from "@/lib/auth";

export async function POST() {
    try {
        const success = await refreshSession();

        if (!success) {
            return NextResponse.json(
                { error: "Session expired. Please sign in again." },
                {
                    status: 401,
                    headers: {
                        "Cache-Control": "no-store",
                    },
                }
            );
        }

        return NextResponse.json(
            { message: "Session refreshed successfully." },
            {
                headers: {
                    "Cache-Control": "no-store",
                },
            }
        );
    } catch {
        return NextResponse.json(
            { error: "Unable to refresh session." },
            { status: 500 }
        );
    }
}