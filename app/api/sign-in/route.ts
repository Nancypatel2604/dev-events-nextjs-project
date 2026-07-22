import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import connectDB from "@/database/mongoose";
import User from "@/database/User";

export async function POST(req: NextRequest) {
    try {
        await connectDB();

        const { email, password } = await req.json();

        if (!email || !password) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Email and password are required",
                },
                { status: 400 }
            );
        }


        // Find user
        const user = await User.findOne({ email });

        if (!user) {
            return NextResponse.json(
                {
                    success: false,
                    message: "User not found",
                },
                { status: 404 }
            );
        }


        // Compare password
        const isPasswordCorrect = await bcrypt.compare(
            password,
            user.password
        );


        if (!isPasswordCorrect) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Invalid password",
                },
                { status: 401 }
            );
        }


        return NextResponse.json(
            {
                success: true,
                message: "Login successful",
                user: {
                    id: user._id,
                    username: user.username,
                    email: user.email,
                },
            },
            { status: 200 }
        );


    } catch (error) {
        console.error("SIGN IN ERROR:", error);

        return NextResponse.json(
            {
                success: false,
                message: "Sign in failed",
            },
            { status: 500 }
        );
    }
}