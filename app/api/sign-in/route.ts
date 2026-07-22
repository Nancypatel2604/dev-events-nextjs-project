import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import connectDB from '@/database/mongoose';
import User from '@/database/User';

export async function POST(req: NextRequest) {
    try {
        await connectDB();

        const { emailOrUsername, password } = await req.json();

        if (!emailOrUsername || !password) {
            return NextResponse.json(
                { success: false, message: 'Email/Username and password are required' },
                { status: 400 }
            );
        }

        // 1. Query MongoDB for user by email OR username
        const user = await User.findOne({
            $or: [
                { email: emailOrUsername.toLowerCase() },
                { username: emailOrUsername.toLowerCase() },
            ],
        });

        if (!user) {
            return NextResponse.json(
                { success: false, message: 'User does not exist' },
                { status: 404 }
            );
        }

        // 2. Compare entered password with stored hashed password
        const isPasswordCorrect = await bcrypt.compare(password, user.password);

        if (!isPasswordCorrect) {
            return NextResponse.json(
                { success: false, message: 'Invalid password' },
                { status: 401 }
            );
        }

        return NextResponse.json(
            {
                success: true,
                message: 'Logged in successfully',
                user: {
                    id: user._id,
                    username: user.username,
                    email: user.email,
                },
            },
            { status: 200 }
        );
    } catch (error) {
        console.error('SIGN IN ERROR:', error);
        return NextResponse.json(
            { success: false, message: 'Sign in failed' },
            { status: 500 }
        );
    }
}