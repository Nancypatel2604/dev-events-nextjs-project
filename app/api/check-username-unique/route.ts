import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/database/mongoose";
import User from "@/database/User";
import { usernameSchema } from "@/app/schemas/usernameSchema";

export async function GET(req: NextRequest) {
    try {
        await connectDB();

        const { searchParams } = new URL(req.url);
        const rawUsername = searchParams.get("username");

        // 1. Check parameter presence
        if (!rawUsername) {
            return NextResponse.json(
                {
                    success: false,
                    isAvailable: false,
                    message: "Username parameter is required.",
                },
                { status: 400 }
            );
        }

        const username = rawUsername.trim().toLowerCase();

        // 2. Validate format using Zod usernameSchema
        const parsed = usernameSchema.safeParse({ username });

        if (!parsed.success) {
            return NextResponse.json(
                {
                    success: false,
                    isAvailable: false,
                    message: parsed.error.issues[0]?.message || "Invalid username format.",
                },
                { status: 400 }
            );
        }

        // 3. Query MongoDB efficiently
        const existingUser = await User.findOne({ username })
            .select("_id")
            .lean();

        if (existingUser) {
            return NextResponse.json(
                {
                    success: false,
                    isAvailable: false,
                    message: "Username is already taken.",
                },
                { status: 409 }
            );
        }

        return NextResponse.json(
            {
                success: true,
                isAvailable: true,
                message: "Username is available.",
            },
            { status: 200 }
        );
    } catch (error) {
        console.error("CHECK USERNAME UNIQUE ERROR:", error);

        return NextResponse.json(
            {
                success: false,
                isAvailable: false,
                message: "Unable to check username uniqueness.",
            },
            { status: 500 }
        );
    }
}