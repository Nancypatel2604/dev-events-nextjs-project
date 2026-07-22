import { NextRequest, NextResponse } from "next/server";
import connectToDatabase from "@/lib/mongodb";
import User from "@/database/User";

export async function GET(req: NextRequest) {
    try {
        await connectToDatabase();

        const { searchParams } = new URL(req.url);

        const username = searchParams.get("username");

        if (!username) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Username is required",
                },
                {
                    status: 400,
                }
            );
        }

        const existingUser = await User.findOne({
            username,
        });

        if (existingUser) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Username is already taken",
                },
                {
                    status: 200,
                }
            );
        }

        return NextResponse.json(
            {
                success: true,
                message: "Username is available",
            },
            {
                status: 200,
            }
        );

    } catch (error) {
        console.log("Username check error:", error);

        return NextResponse.json(
            {
                success: false,
                message: "Unable to check username.",
            },
            {
                status: 500,
            }
        );
    }
}