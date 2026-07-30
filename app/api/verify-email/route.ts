import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { connectToDatabase, User } from "@/database";
import { verifySchema } from "@/app/schemas/verifySchema";

export async function POST(req: NextRequest) {
    try {
        await connectToDatabase();

        const body = await req.json();

        // 1. Validate request payload using Zod
        const parsed = verifySchema.safeParse(body);

        if (!parsed.success) {
            return NextResponse.json(
                {
                    success: false,
                    message: parsed.error.issues[0]?.message || "Invalid input format.",
                },
                { status: 400 }
            );
        }

        const { email, code } = parsed.data;

        // 2. Find user by email
        const user = await User.findOne({ email });

        if (!user) {
            return NextResponse.json(
                {
                    success: false,
                    message: "User account not found.",
                },
                { status: 404 }
            );
        }

        // 3. Prevent redundant verification attempts
        if (user.isVerified) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Account is already verified. Please sign in.",
                },
                { status: 400 }
            );
        }

        // 4. Validate OTP expiry
        if (
            !user.verifyCode ||
            !user.verifyCodeExpiry ||
            new Date(user.verifyCodeExpiry) < new Date()
        ) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Verification code has expired. Please request a new code.",
                },
                { status: 400 }
            );
        }

        // 5. Compare submitted OTP against stored value (plain text or bcrypt hash)
        let isCodeValid = false;

        if (
            user.verifyCode.startsWith("$2a$") ||
            user.verifyCode.startsWith("$2b$")
        ) {
            isCodeValid = await bcrypt.compare(code, user.verifyCode);
        } else {
            isCodeValid = user.verifyCode === code;
        }

        if (!isCodeValid) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Invalid verification code. Please check and try again.",
                },
                { status: 400 }
            );
        }

        // 6. Update user verification state in MongoDB
        // Works seamlessly with NextAuth's `authorize` function
        await User.findByIdAndUpdate(user._id, {
            $set: { isVerified: true },
            $unset: { verifyCode: 1, verifyCodeExpiry: 1 },
        });

        return NextResponse.json(
            {
                success: true,
                message: "Email verified successfully! You can now sign in.",
            },
            { status: 200 }
        );
    } catch (error) {
        console.error("VERIFY EMAIL ERROR:", error);

        return NextResponse.json(
            {
                success: false,
                message: "An internal server error occurred while verifying.",
            },
            { status: 500 }
        );
    }
}