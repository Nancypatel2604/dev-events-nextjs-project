// app/(auth)/profile/page.tsx
import { getServerSession } from "next-auth/next";
import { redirect } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import {
    ShieldCheck,
    UserCircle,
    Mail,
    CalendarDays,
    User,
} from "lucide-react";

import { authOptions } from "@/app/api/auth/[...nextauth]/route"; // Ensure this matches your route path
import LogoutButton from "@/components/LogoutButton";
import { Button } from "@/components/ui/button";

export default async function ProfilePage() {
    // Get NextAuth session on the server
    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
        return (
            <div className="flex min-h-screen flex-col items-center justify-center px-4 text-center">
                <div className="w-full max-w-md rounded-2xl border border-white/10 bg-black/40 p-8 backdrop-blur-md">
                    <User className="mx-auto mb-4 h-12 w-12 text-gray-400" />
                    <h2 className="text-2xl font-bold text-white">Access Denied</h2>
                    <p className="mt-2 text-sm text-gray-400">
                        Please sign in to view and manage your profile details.
                    </p>
                    <Link href="/sign-in" className="mt-6 block">
                        <Button className="w-full">Sign In</Button>
                    </Link>
                </div>
            </div>
        );
    }

    const user = session.user as any;
    const userAvatar = user.image || "/images/default-avatar.png";
    const username = user.username || user.name || "Developer";
    const email = user.email || "N/A";
    const role = user.role || "User";
    const isVerified = user.isVerified ?? true;
    const joinedDate = "22 July 2026";

    return (
        <main className="flex min-h-screen items-center justify-center px-4 py-12">
            <section className="w-full max-w-md rounded-2xl border border-white/10 bg-black/40 p-8 text-white shadow-xl backdrop-blur-md">
                {/* Profile Header */}
                <div className="flex flex-col items-center text-center">
                    <div className="relative mb-4 h-28 w-28 overflow-hidden rounded-full border-2 border-cyan-400/50 p-1 shadow-lg">
                        <Image
                            src={userAvatar}
                            alt={username}
                            fill
                            className="rounded-full object-cover"
                            priority
                        />
                    </div>

                    <h1 className="text-2xl font-bold tracking-tight">{username}</h1>
                    <p className="text-sm text-gray-400">{email}</p>
                </div>

                {/* Profile Information List */}
                <div className="mt-8 space-y-4 rounded-xl border border-white/5 bg-white/5 p-4 text-sm">
                    <div className="flex items-center gap-3 text-gray-300">
                        <UserCircle size={20} className="text-cyan-400" />
                        <span>
                            <strong className="text-white">Username:</strong> {username}
                        </span>
                    </div>

                    <div className="flex items-center gap-3 text-gray-300">
                        <Mail size={20} className="text-cyan-400" />
                        <span>
                            <strong className="text-white">Email:</strong> {email}
                        </span>
                    </div>

                    <div className="flex items-center gap-3 text-gray-300">
                        <ShieldCheck size={20} className="text-cyan-400" />
                        <span>
                            <strong className="text-white">Role:</strong> {role}
                        </span>
                    </div>

                    <div className="flex items-center gap-3 text-gray-300">
                        <CalendarDays size={20} className="text-cyan-400" />
                        <span>
                            <strong className="text-white">Joined:</strong> {joinedDate}
                        </span>
                    </div>

                    <div className="flex items-center gap-3 text-gray-300">
                        <ShieldCheck size={20} className="text-cyan-400" />
                        <span>
                            <strong className="text-white">Status:</strong>{" "}
                            <span
                                className={
                                    isVerified
                                        ? "font-semibold text-green-400"
                                        : "font-semibold text-amber-400"
                                }
                            >
                                {isVerified ? "Verified" : "Not Verified"}
                            </span>
                        </span>
                    </div>
                </div>

                {/* Action Buttons */}
                <div className="mt-8 space-y-3">
                    <Link href="/profile/edit" className="block w-full">
                        <Button className="w-full">Edit Profile</Button>
                    </Link>

                    <Link href="/change-password" className="block w-full">
                        <Button variant="outline" className="w-full border-white/20">
                            Change Password
                        </Button>
                    </Link>

                    {/* NextAuth Logout Button */}
                    <LogoutButton />
                </div>
            </section>
        </main>
    );
}