import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";

import connectDB from "@/database/mongoose";
import User from "@/database/User";
import { sendVerificationEmail } from "@/lib/mail";
import { generateOTP } from "@/lib/otp";

const resendSchema = z.object({
    email: z
        .string()
        .trim()
        .email("Please enter a valid email address"),
});

export async function POST(req: NextRequest) {
    try {
        await connectDB();

        const body = await req.json();

        const parsed = resendSchema.safeParse(body);

        if (!parsed.success) {
            return NextResponse.json(
                {
                    success: false,
                    message: parsed.error.issues[0]?.message || "Invalid email address",
                },
                { status: 400 }
            );
        }

        const email = parsed.data.email.toLowerCase().trim();

        const user = await User.findOne({ email });

        if (!user) {
            return NextResponse.json(
                {
                    success: false,
                    message: "No account found with this email.",
                },
                { status: 404 }
            );
        }

        if (user.isVerified) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Your email is already verified.",
                },
                { status: 400 }
            );
        }

        // Prevent OTP spam / Rate Limiting (60-second cooldown)
        const COOLDOWN_SECONDS = 60;

        if (user.lastVerificationEmailSent) {
            const timeElapsedInSeconds = Math.floor(
                (Date.now() - new Date(user.lastVerificationEmailSent).getTime()) / 1000
            );

            if (timeElapsedInSeconds < COOLDOWN_SECONDS) {
                const remainingSeconds = COOLDOWN_SECONDS - timeElapsedInSeconds;
                return NextResponse.json(
                    {
                        success: false,
                        message: `Please wait ${remainingSeconds} seconds before requesting another code.`,
                    },
                    { status: 429 }
                );
            }
        }

        // Generate fresh OTP & Hash
        const verifyCode = generateOTP();
        const hashedVerifyCode = await bcrypt.hash(verifyCode, 10);

        const OTP_EXPIRY_MINUTES = Number(process.env.OTP_EXPIRY_MINUTES ?? 10);

        // Send Email First
        const emailResponse = await sendVerificationEmail(email, verifyCode);

        if (!emailResponse.success) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Failed to send verification email. Please try again.",
                },
                { status: 500 }
            );
        }

        // Update Database ONLY after email delivery succeeds
        user.verifyCode = hashedVerifyCode;
        user.verifyCodeExpiry = new Date(
            Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000
        );
        user.lastVerificationEmailSent = new Date();

        await user.save();

        return NextResponse.json(
            {
                success: true,
                message: "A new verification code has been sent to your email.",
            },
            { status: 200 }
        );
    } catch (error) {
        console.error("RESEND OTP ERROR:", error);

        return NextResponse.json(
            {
                success: false,
                message: "Internal server error.",
            },
            { status: 500 }
        );
    }
}