// app/api/logout/route.ts
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
    try {
        const response = NextResponse.json(
            {
                success: true,
                message: "Logged out successfully",
            },
            { status: 200 }
        );

        // Clear custom auth/session JWT cookies
        const cookieOptions = {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax" as const,
            path: "/",
            expires: new Date(0), // Set expiration date in the past
            maxAge: 0,             // Immediately expire across all browsers
        };

        response.cookies.set("token", "", cookieOptions);
        response.cookies.set("session", "", cookieOptions);

        // Clear NextAuth standard session cookies
        response.cookies.set("next-auth.session-token", "", cookieOptions);
        response.cookies.set("__Secure-next-auth.session-token", "", cookieOptions);

        return response;
    } catch (error) {
        console.error("LOGOUT ERROR:", error);
        return NextResponse.json(
            {
                success: false,
                message: "Failed to log out. Please try again.",
            },
            { status: 500 }
        );
    }
}