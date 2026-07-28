"use client";

import Image from "next/image";
import Link from "next/link";
import { ShieldCheck, UserCircle, Mail, CalendarDays } from "lucide-react";

import { Button } from "@/components/ui/button";

export default function ProfilePage() {
    // Replace with useSession() after Auth.js setup
    const user = {
        username: "Nancy",
        email: "nancy@example.com",
        role: "User",
        verified: true,
        joined: "22 July 2026",
        avatar: "/images/default-avatar.png",
    };

    return (
        <main className="profile-page">
            <section className="profile-card">
                <div className="profile-header">
                    <Image
                        src={user.avatar}
                        alt="Profile"
                        width={120}
                        height={120}
                        className="profile-avatar"
                        priority
                    />

                    <h1>{user.username}</h1>

                    <p>{user.email}</p>
                </div>

                <div className="profile-info">
                    <div className="profile-item">
                        <UserCircle size={20} />
                        <span>
              <strong>Username:</strong> {user.username}
            </span>
                    </div>

                    <div className="profile-item">
                        <Mail size={20} />
                        <span>
              <strong>Email:</strong> {user.email}
            </span>
                    </div>

                    <div className="profile-item">
                        <ShieldCheck size={20} />
                        <span>
              <strong>Role:</strong> {user.role}
            </span>
                    </div>

                    <div className="profile-item">
                        <CalendarDays size={20} />
                        <span>
              <strong>Joined:</strong> {user.joined}
            </span>
                    </div>

                    <div className="profile-item">
                        <ShieldCheck size={20} />
                        <span>
              <strong>Status:</strong>{" "}
                            {user.verified ? "Verified" : "Not Verified"}
            </span>
                    </div>
                </div>

                <div className="profile-actions">
                    <Link href="/profile/edit">
                        <Button className="w-full">
                            Edit Profile
                        </Button>
                    </Link>

                    <Link href="/change-password">
                        <Button
                            variant="outline"
                            className="w-full"
                        >
                            Change Password
                        </Button>
                    </Link>

                    <Button
                        variant="destructive"
                        className="w-full"
                    >
                        Logout
                    </Button>
                </div>
            </section>
        </main>
    );
}