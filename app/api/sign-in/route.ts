// app/api/sign-in/route.ts
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

import connectDB from "@/database/mongoose";
import User from "@/database/User";

const signInSchema = z.object({
    identifier: z.string().trim().min(1, "Email or username is required"),
    password: z.string().min(1, "Password is required"),
});

export async function POST(req: NextRequest) {
    try {
        await connectDB();
        const body = await req.json();

        // Support both 'identifier' and 'email' keys from request body
        const rawIdentifier = body.identifier || body.email || "";
        const rawPassword = body.password || "";

        const parsed = signInSchema.safeParse({
            identifier: rawIdentifier,
            password: rawPassword,
        });

        if (!parsed.success) {
            console.log("❌ SIGN-IN VALIDATION ERROR:", parsed.error.format());
            return NextResponse.json(
                {
                    success: false,
                    message: parsed.error.issues[0]?.message || "Please enter username/email and password.",
                },
                { status: 400 }
            );
        }

        const { identifier, password } = parsed.data;
        const cleanIdentifier = identifier.toLowerCase();

        console.log(`🔍 ATTENTING SIGN-IN FOR: "${cleanIdentifier}"`);

        // 1. Look up user by email or username, explicitly selecting +password
        const user = await User.findOne({
            $or: [
                { email: cleanIdentifier },
                { username: cleanIdentifier },
            ],
        }).select("+password");

        if (!user) {
            console.log(`❌ SIGN-IN FAILED: No user found in MongoDB for identifier "${cleanIdentifier}"`);
            return NextResponse.json(
                {
                    success: false,
                    message: "Invalid email/username or password.",
                },
                { status: 400 }
            );
        }

        // 2. Check if account is currently locked out
        if (user.isLocked) {
            console.log(`🔒 SIGN-IN FAILED: Account locked for user "${user.email}"`);
            return NextResponse.json(
                {
                    success: false,
                    message: "Account is temporarily locked due to too many failed login attempts. Please try again later.",
                },
                { status: 423 }
            );
        }

        // 3. Compare password using instance method on User.ts model
        const isPasswordValid = await user.comparePassword(password);

        if (!isPasswordValid) {
            console.log(`❌ SIGN-IN FAILED: Password mismatch for user "${user.email}"`);
            await user.incLoginAttempts();
            return NextResponse.json(
                {
                    success: false,
                    message: "Invalid email/username or password.",
                },
                { status: 400 }
            );
        }

        // 4. Verify email status
        if (user.isVerified === false) {
            console.log(`⚠️ SIGN-IN FAILED: Email not verified for user "${user.email}"`);
            return NextResponse.json(
                {
                    success: false,
                    message: "Please verify your email address before signing in.",
                },
                { status: 400 }
            );
        }

        // 5. Reset login attempts upon successful authentication
        await user.resetLoginAttempts();

        console.log(`✅ SIGN-IN SUCCESSFUL: "${user.email}"`);

        return NextResponse.json(
            {
                success: true,
                message: "Signed in successfully!",
                user: {
                    id: user._id,
                    email: user.email,
                    username: user.username,
                    role: user.role,
                },
            },
            { status: 200 }
        );
    } catch (error) {
        console.error("💥 SIGN-IN SERVER ERROR:", error);
        return NextResponse.json(
            { success: false, message: "Internal server error." },
            { status: 500 }
        );
    }
}