import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";

import connectDB from "@/database/mongoose";
import User from "@/database/User";
import { verifySchema } from "@/app/schemas/verifySchema";

export async function POST(req: NextRequest) {
    try {
        await connectDB();

        const body = await req.json();

        const email = body.email?.trim().toLowerCase();
        const code = body.code?.trim();

        const parsed = verifySchema.safeParse({
            identifier: code,
        });

        if (!parsed.success) {
            return NextResponse.json(
                {
                    success: false,
                    message: parsed.error.issues[0].message,
                },
                {
                    status: 400,
                }
            );
        }

        if (!email) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Email is required.",
                },
                {
                    status: 400,
                }
            );
        }

        const user = await User.findOne({ email });

        if (!user) {
            return NextResponse.json(
                {
                    success: false,
                    message: "User not found.",
                },
                {
                    status: 404,
                }
            );
        }

        if (user.isVerified) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Email is already verified.",
                },
                {
                    status: 400,
                }
            );
        }

        if (
            !user.verifyCode ||
            !user.verifyCodeExpiry ||
            new Date(user.verifyCodeExpiry) < new Date()
        ) {
            return NextResponse.json(
                {
                    success: false,
                    message:
                        "Verification code has expired. Please request a new one.",
                },
                {
                    status: 400,
                }
            );
        }

        const isCodeValid = await bcrypt.compare(
            code,
            user.verifyCode
        );

        if (!isCodeValid) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Invalid verification code.",
                },
                {
                    status: 400,
                }
            );
        }

        user.isVerified = true;
        user.verifyCode = undefined;
        user.verifyCodeExpiry = undefined;

        await user.save();

        return NextResponse.json(
            {
                success: true,
                message: "Email verified successfully.",
            },
            {
                status: 200,
            }
        );
    } catch (error) {
        console.error("VERIFY EMAIL ERROR:", error);

        return NextResponse.json(
            {
                success: false,
                message: "Internal server error.",
            },
            {
                status: 500,
            }
        );
    }
}