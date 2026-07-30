import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { z } from "zod";

import connectDB from "@/database/mongoose";
import User from "@/database/User";

const forgotPasswordSchema = z.object({
    email: z
        .string()
        .trim()
        .toLowerCase()
        .min(1, "Email is required")
        .email("Please enter a valid email address"),
});

export async function POST(req: NextRequest) {
    try {
        await connectDB();
        const body = await req.json();

        const parsed = forgotPasswordSchema.safeParse(body);
        if (!parsed.success) {
            return NextResponse.json(
                {
                    success: false,
                    message: parsed.error.issues[0]?.message || "Invalid email address.",
                },
                { status: 400 }
            );
        }

        const { email } = parsed.data;

        const user = await User.findOne({ email });
        if (!user) {
            // Return success even if user doesn't exist for security reasons
            return NextResponse.json(
                {
                    success: true,
                    message: "If an account exists with that email, a reset link has been sent.",
                },
                { status: 200 }
            );
        }

        // Generate reset token and expiration (1 hour)
        const resetToken = crypto.randomBytes(32).toString("hex");
        const tokenExpiry = new Date(Date.now() + 3600000);

        user.verifyToken = resetToken;
        user.verifyTokenExpiry = tokenExpiry;
        await user.save();

        // Construct reset URL without double-encoding
        const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
        const resetUrl = `${baseUrl}/reset-password?token=${resetToken}&email=${encodeURIComponent(user.email)}`;

        // TODO: Send email using your email provider (e.g., Resend, Nodemailer)
        // await sendResetEmail(user.email, resetUrl);
        console.log("RESET LINK CREATED:", resetUrl);

        return NextResponse.json(
            {
                success: true,
                message: "If an account exists with that email, a reset link has been sent.",
            },
            { status: 200 }
        );
    } catch (error) {
        console.error("FORGOT PASSWORD ERROR:", error);
        return NextResponse.json(
            { success: false, message: "Internal server error." },
            { status: 500 }
        );
    }
}