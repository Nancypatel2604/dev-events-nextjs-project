import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";

import connectDB from "@/database/mongoose";
import User from "@/database/User";

const passwordRules = z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(100, "Password is too long");

const resetPasswordSchema = z.object({
    token: z.string().trim().min(1, "Token is required"),
    email: z.string().trim().optional(),
    password: passwordRules,
});

export async function POST(req: NextRequest) {
    try {
        await connectDB();
        const body = await req.json();

        const parsed = resetPasswordSchema.safeParse(body);
        if (!parsed.success) {
            console.error("ZOD VALIDATION ERROR:", parsed.error.format());
            return NextResponse.json(
                {
                    success: false,
                    message: parsed.error.issues[0]?.message || "Invalid input data",
                },
                { status: 400 }
            );
        }

        const { token, email, password } = parsed.data;

        // Safely decode any leftover %40 in email
        const cleanedEmail = email ? decodeURIComponent(email).toLowerCase() : undefined;

        // Flexible MongoDB query
        const query: Record<string, any> = {
            verifyToken: token,
            verifyTokenExpiry: { $gt: new Date() },
        };

        if (cleanedEmail) {
            query.email = cleanedEmail;
        }

        const user = await User.findOne(query);

        if (!user) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Invalid or expired password reset link.",
                },
                { status: 400 }
            );
        }

        // Hash new password and clear token fields
        const hashedPassword = await bcrypt.hash(password, 10);

        user.password = hashedPassword;
        user.verifyToken = undefined;
        user.verifyTokenExpiry = undefined;

        await user.save();

        return NextResponse.json(
            {
                success: true,
                message: "Password reset successfully! You can now sign in.",
            },
            { status: 200 }
        );
    } catch (error) {
        console.error("RESET PASSWORD ERROR:", error);
        return NextResponse.json(
            { success: false, message: "Internal server error." },
            { status: 500 }
        );
    }
}