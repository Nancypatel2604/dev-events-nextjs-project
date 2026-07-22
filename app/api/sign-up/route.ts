import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import connectDB from '@/database/mongoose';
import User from '@/database/User';

export async function POST(req: NextRequest) {
    try {
        await connectDB();

        const { username, email, password } = await req.json();

        // 1. Check if username or email already exists
        const existingUserByUsername = await User.findOne({ username });
        if (existingUserByUsername) {
            return NextResponse.json(
                { success: false, message: 'Username is already taken' },
                { status: 400 }
            );
        }

        const existingUserByEmail = await User.findOne({ email });
        if (existingUserByEmail) {
            return NextResponse.json(
                { success: false, message: 'Email is already registered' },
                { status: 400 }
            );
        }

        // 2. Hash the password before saving
        const hashedPassword = await bcrypt.hash(password, 10);

        // 3. Save new user to MongoDB
        const newUser = new User({
            username: username.toLowerCase(),
            email: email.toLowerCase(),
            password: hashedPassword,
            isVerified: true, // Set to false if using email verification codes
        });

        await newUser.save();

        return NextResponse.json(
            {
                success: true,
                message: 'User registered successfully!',
            },
            { status: 201 }
        );
    } catch (error) {
        console.error('SIGN UP ERROR:', error);
        return NextResponse.json(
            { success: false, message: 'Error registering user' },
            { status: 500 }
        );
    }
}