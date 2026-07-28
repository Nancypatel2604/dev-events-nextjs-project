import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import connectDB from "@/database/mongoose";
import User from "@/database/User";
import { signUpSchema } from "@/app/schemas/signUpSchema";
import { sendVerificationEmail } from "@/lib/mail";
import { generateOTP } from "@/lib/otp";

const verifyCode = generateOTP();

export async function POST(req: NextRequest) {
    try {
        await connectDB();

        const body = await req.json();

        const parsed = signUpSchema.safeParse(body);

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

        const username = parsed.data.username.trim().toLowerCase();
        const email = parsed.data.email.trim().toLowerCase();
        const password = parsed.data.password;

        // Check if username already exists
        const existingUsername = await User.findOne({ username });

        if (existingUsername) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Username is already taken.",
                },
                {
                    status: 409,
                }
            );
        }

        // Check if email already exists
        const existingEmail = await User.findOne({ email });

        if (existingEmail) {
            return NextResponse.json(
                {
                    success: false,
                    message: existingEmail.isVerified
                        ? "Email is already registered."
                        : "Email exists but is not verified. Please verify your email.",
                },
                {
                    status: 409,
                }
            );
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 12);

        // Generate 6-digit OTP
        const verifyCode = Math.floor(
            100000 + Math.random() * 900000
        ).toString();

        // Hash OTP before storing in DB
        const hashedVerifyCode = await bcrypt.hash(verifyCode, 10);

        // OTP expiry
        const OTP_EXPIRY_MINUTES = Number(
            process.env.OTP_EXPIRY_MINUTES ?? 10
        );

        const verifyCodeExpiry = new Date(
            Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000
        );

        // Create new user
        const newUser = await User.create({
            username,
            email,
            password: hashedPassword,

            isVerified: false,

            verifyCode: hashedVerifyCode,
            verifyCodeExpiry,
            lastVerificationEmailSent: new Date()
        });

        // Send verification email
        const emailResponse = await sendVerificationEmail(
            email,
            verifyCode
        );

        // Delete user if email fails
        if (!emailResponse.success) {
            await User.deleteOne({ _id: newUser._id });

            return NextResponse.json(
                {
                    success: false,
                    message:
                        "Failed to send verification email. Please try again.",
                },
                {
                    status: 500,
                }
            );
        }

        return NextResponse.json(
            {
                success: true,
                message:
                    "Account created successfully. Please verify your email.",
                data: {
                    email: newUser.email,
                },
            },
            {
                status: 201,
            }
        );
    } catch (error) {
        console.error("SIGN UP ERROR:", error);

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