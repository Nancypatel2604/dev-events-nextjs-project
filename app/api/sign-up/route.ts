import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import connectDB from "@/database/mongoose";
import User from "@/database/User";

export async function POST(req: NextRequest) {
    try {
        await connectDB();

        const { username, email, password } = await req.json();

        if (!username || !email || !password) {
            return NextResponse.json(
                {
                    success: false,
                    message: "All fields are required",
                },
                { status: 400 }
            );
        }

        // Check existing user
        const existingUser = await User.findOne({
            $or: [
                { email },
                { username }
            ],
        });

        if (existingUser) {
            return NextResponse.json(
                {
                    success: false,
                    message: "User already exists",
                },
                { status: 409 }
            );
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Create user
        const user = await User.create({
            username,
            email,
            password: hashedPassword,
        });

        return NextResponse.json(
            {
                success: true,
                message: "Account created successfully",
                user: {
                    id: user._id,
                    username: user.username,
                    email: user.email,
                },
            },
            { status: 201 }
        );
    } catch (error) {
        console.error("SIGN UP ERROR:", error);

        return NextResponse.json(
            {
                success: false,
                message: "Sign up failed",
            },
            { status: 500 }
        );
    }
}