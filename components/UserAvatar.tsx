"use client";

import { useMemo } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

interface UserAvatarProps {
    image?: string | null;
    name?: string | null;
    username?: string | null;
    email?: string | null;
    className?: string;
    size?: "sm" | "md" | "lg" | "xl";
}

const SIZE_MAP = {
    sm: "h-8 w-8 text-xs",
    md: "h-10 w-10 text-sm",
    lg: "h-12 w-12 text-base",
    xl: "h-16 w-16 text-lg",
};

/**
 * Generates 1 to 2 uppercase initials from name, username, or email.
 */
function getInitials(
    name?: string | null,
    username?: string | null,
    email?: string | null
): string {
    const displayName = name || username || email || "User";

    // If email, use part before @
    const cleanName = displayName.includes("@")
        ? displayName.split("@")[0]
        : displayName;

    const parts = cleanName.trim().split(/\s+/);

    if (parts.length >= 2) {
        return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    }

    return cleanName.slice(0, 2).toUpperCase();
}

/**
 * Generates a consistent background color class based on string hash.
 */
function getAvatarColor(identifier: string): string {
    const colors = [
        "bg-red-500 text-white",
        "bg-orange-500 text-white",
        "bg-amber-600 text-white",
        "bg-emerald-600 text-white",
        "bg-teal-600 text-white",
        "bg-cyan-600 text-white",
        "bg-blue-600 text-white",
        "bg-indigo-600 text-white",
        "bg-violet-600 text-white",
        "bg-fuchsia-600 text-white",
    ];

    let hash = 0;
    for (let i = 0; i < identifier.length; i++) {
        hash = identifier.charCodeAt(i) + ((hash << 5) - hash);
    }

    const index = Math.abs(hash) % colors.length;
    return colors[index];
}

export default function UserAvatar({
                                       image,
                                       name,
                                       username,
                                       email,
                                       className,
                                       size = "md",
                                   }: UserAvatarProps) {
    const initials = useMemo(
        () => getInitials(name, username, email),
        [name, username, email]
    );

    const colorClass = useMemo(
        () => getAvatarColor(name || username || email || "User"),
        [name, username, email]
    );

    return (
        <Avatar className={cn(SIZE_MAP[size], "relative select-none", className)}>
            {image ? (
                <AvatarImage
                    src={image}
                    alt={name || username || "User profile image"}
                    className="object-cover"
                />
            ) : null}
            <AvatarFallback
                className={cn("font-semibold transition-colors", colorClass)}
            >
                {initials}
            </AvatarFallback>
        </Avatar>
    );
}