import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import connectDB from "@/database/mongoose";
import User from "@/database/User";

export async function POST(request: NextRequest) {
    try {
        await connectDB();

        const { token, newPassword } = await request.json();

        if (!token || !newPassword) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Token and new password are required",
                },
                {
                    status: 400,
                }
            );
        }

        // Find user using reset token
        const user = await User.findOne({
            verifyToken: token,
            verifyTokenExpiry: {
                $gt: Date.now(),
            },
        });

        if (!user) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Invalid or expired reset token",
                },
                {
                    status: 400,
                }
            );
        }

        // Hash new password
        const hashedPassword = await bcrypt.hash(newPassword, 10);

        // Update password
        user.password = hashedPassword;

        // Remove reset token after successful reset
        user.verifyToken = undefined;
        user.verifyTokenExpiry = undefined;

        await user.save();

        return NextResponse.json(
            {
                success: true,
                message: "Password reset successfully",
            },
            {
                status: 200,
            }
        );

    } catch (error) {
        console.error("Reset password error:", error);

        return NextResponse.json(
            {
                success: false,
                message: "Internal server error",
            },
            {
                status: 500,
            }
        );
    }
}