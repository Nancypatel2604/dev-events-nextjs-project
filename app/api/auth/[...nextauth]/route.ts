import NextAuth, { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { connectToDatabase, User } from "@/database";

export const authOptions: NextAuthOptions = {
    providers: [
        CredentialsProvider({
            id: "credentials",
            name: "Credentials",
            credentials: {
                emailOrUsername: { label: "Email or Username", type: "text" },
                password: { label: "Password", type: "password" },
            },
            async authorize(credentials) {
                if (!credentials?.emailOrUsername || !credentials?.password) {
                    throw new Error("Please fill in all fields.");
                }

                await connectToDatabase();

                const user = await User.findOne({
                    $or: [
                        { email: credentials.emailOrUsername.toLowerCase() },
                        { username: credentials.emailOrUsername },
                    ],
                });

                if (!user) {
                    throw new Error("No user found with these credentials.");
                }

                if (!user.isVerified) {
                    throw new Error("Please verify your email address before logging in.");
                }

                // Guard check for TypeScript: satisfies strict null checking for bcrypt.compare
                if (!user.password) {
                    throw new Error("Invalid password or account registered via social login.");
                }

                const isPasswordValid = await bcrypt.compare(
                    credentials.password,
                    user.password
                );

                if (!isPasswordValid) {
                    throw new Error("Incorrect password.");
                }

                return {
                    id: user._id.toString(),
                    name: user.username,
                    email: user.email,
                    username: user.username,
                    role: user.role || "User",
                    isVerified: user.isVerified,
                };
            },
        }),
    ],
    callbacks: {
        async jwt({ token, user }) {
            if (user) {
                token._id = user.id;
                token.username = (user as any).username;
                token.role = (user as any).role;
                token.isVerified = (user as any).isVerified;
            }
            return token;
        },
        async session({ session, token }) {
            if (token && session.user) {
                (session.user as any)._id = token._id;
                (session.user as any).username = token.username;
                (session.user as any).role = token.role;
                (session.user as any).isVerified = token.isVerified;
            }
            return session;
        },
    },
    session: {
        strategy: "jwt",
    },
    pages: {
        signIn: "/sign-in",
    },
    secret: process.env.NEXTAUTH_SECRET,
};

const handler = NextAuth(authOptions);

export { handler as GET, handler as POST };