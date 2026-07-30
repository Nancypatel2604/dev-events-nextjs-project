// app/api/sign-up/route.ts
import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { connectToDatabase, User } from "@/database";
import { signUpSchema } from "@/app/schemas/signUpSchema";
import { sendVerificationEmail } from "@/lib/mail";
import { generateOTP } from "@/lib/otp";

export async function POST(req: NextRequest) {
    try {
        await connectToDatabase();
        const body = await req.json();

        // Safely validate input data against Zod
        const parsed = signUpSchema.safeParse(body);

        if (!parsed.success) {
            return NextResponse.json(
                {
                    success: false,
                    message: parsed.error.issues[0]?.message || "Invalid input data",
                },
                { status: 400 }
            );
        }

        const { username, email, password } = parsed.data;

        // Normalize email
        const normalizedEmail = email.toLowerCase().trim();

        // Check if username already exists
        const existingUsername = await User.findOne({ username });
        if (existingUsername) {
            return NextResponse.json(
                { success: false, message: "Username is already taken." },
                { status: 400 }
            );
        }

        // Check if email already exists
        const existingUserByEmail = await User.findOne({ email: normalizedEmail });

        if (existingUserByEmail) {
            if (existingUserByEmail.isVerified) {
                return NextResponse.json(
                    { success: false, message: "Email is already registered and verified." },
                    { status: 400 }
                );
            } else {
                // Generate OTP for email verification
                const verifyCode = generateOTP();
                const hashedVerifyCode = await bcrypt.hash(verifyCode, 10);

                // Pass plain-text password — Mongoose pre("save") hook will hash it
                existingUserByEmail.password = password;
                existingUserByEmail.verifyCode = hashedVerifyCode;
                existingUserByEmail.verifyCodeExpiry = new Date(Date.now() + 10 * 60 * 1000);

                await existingUserByEmail.save();

                const emailResult = await sendVerificationEmail(normalizedEmail, verifyCode);

                if (!emailResult.success) {
                    return NextResponse.json(
                        { success: false, message: "Failed to send verification email. Please try again." },
                        { status: 500 }
                    );
                }

                return NextResponse.json(
                    {
                        success: true,
                        message: "Account details updated. Please verify your email with the new code.",
                    },
                    { status: 200 }
                );
            }
        }

        // Generate plain text OTP for the email & hash it for MongoDB
        const verifyCode = generateOTP();
        const hashedVerifyCode = await bcrypt.hash(verifyCode, 10);

        // Send email FIRST before creating database record
        const emailResult = await sendVerificationEmail(normalizedEmail, verifyCode);

        if (!emailResult.success) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Failed to send verification email. Please try again.",
                },
                { status: 500 }
            );
        }

        // Pass plain text password — UserSchema.pre("save") in User.ts will hash it once
        const newUser = new User({
            username,
            email: normalizedEmail,
            password, // 👈 Do not double-hash here
            verifyCode: hashedVerifyCode,
            verifyCodeExpiry: new Date(Date.now() + 10 * 60 * 1000),
            isVerified: false,
            lastVerificationEmailSent: new Date(),
        });

        await newUser.save();

        return NextResponse.json(
            {
                success: true,
                message: "User registered successfully! Please verify your email.",
            },
            { status: 201 }
        );
    } catch (error) {
        console.error("SIGN UP ERROR:", error);
        return NextResponse.json(
            { success: false, message: "Internal server error." },
            { status: 500 }
        );
    }
}