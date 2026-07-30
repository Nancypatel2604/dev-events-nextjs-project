"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button, buttonVariants } from "@/components/ui/button";
import UserAvatar from "@/components/UserAvatar";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Menu, X, PlusCircle, Ticket, User as UserIcon, LogOut } from "lucide-react";
import { cn } from "@/lib/utils";

interface NavbarProps {
    user?: {
        id: string;
        username: string;
        email: string;
        image?: string | null;
        role: "user" | "admin" | "organizer";
    } | null;
}

export default function Navbar({ user }: NavbarProps) {
    const pathname = usePathname();
    const router = useRouter();
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [isLoggingOut, setIsLoggingOut] = useState(false);

    // Call your custom API endpoint to clear cookies
    const handleSignOut = async () => {
        setIsLoggingOut(true);
        try {
            const res = await fetch("/api/logout", { method: "POST" });
            if (res.ok) {
                toast.success("Logged out successfully");
                setMobileMenuOpen(false);
                router.push("/sign-in");
                router.refresh(); // Forces Next.js to revalidate session context
            } else {
                toast.error("Logout failed. Please try again.");
            }
        } catch {
            toast.error("Something went wrong during logout.");
        } finally {
            setIsLoggingOut(false);
        }
    };

    const navLinks = [
        { name: "Home", href: "/" },
        { name: "Events", href: "/events" },
        ...(user ? [{ name: "Bookings", href: "/bookings" }] : []),
    ];

    return (
        <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
            <nav className="container mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
                {/* Brand Logo */}
                <Link href="/" className="logo flex items-center gap-2 transition-opacity hover:opacity-90">
                    <Image
                        src="/icons/logo.png"
                        alt="DevEvent Logo"
                        width={28}
                        height={28}
                        priority
                        className="object-contain"
                    />
                    <span className="text-xl font-bold tracking-tight text-foreground">
                        DevEvent
                    </span>
                </Link>

                {/* Desktop Navigation Links */}
                <ul className="hidden items-center gap-6 md:flex">
                    {navLinks.map((link) => {
                        const isActive = pathname === link.href;
                        return (
                            <li key={link.href}>
                                <Link
                                    href={link.href}
                                    className={cn(
                                        "text-sm font-medium transition-colors hover:text-primary",
                                        isActive ? "text-primary font-semibold" : "text-muted-foreground"
                                    )}
                                >
                                    {link.name}
                                </Link>
                            </li>
                        );
                    })}
                </ul>

                {/* Desktop Action Buttons / User Menu */}
                <div className="hidden items-center gap-4 md:flex">
                    {user ? (
                        <>
                            {(user.role === "admin" || user.role === "organizer") && (
                                <Link
                                    href="/events/create"
                                    className={cn(buttonVariants({ size: "sm" }), "gap-1.5 font-medium")}
                                >
                                    <PlusCircle className="h-4 w-4" />
                                    <span>Create Event</span>
                                </Link>
                            )}

                            <DropdownMenu>
                                <DropdownMenuTrigger className="rounded-full outline-none ring-offset-background focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
                                    <UserAvatar
                                        image={user.image}
                                        username={user.username}
                                        email={user.email}
                                        size="sm"
                                    />
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end" className="w-56">
                                    <DropdownMenuLabel className="font-normal">
                                        <div className="flex flex-col space-y-1">
                                            <p className="text-sm font-medium leading-none text-foreground">
                                                {user.username}
                                            </p>
                                            <p className="text-xs leading-none text-muted-foreground">
                                                {user.email}
                                            </p>
                                        </div>
                                    </DropdownMenuLabel>
                                    <DropdownMenuSeparator />

                                    <DropdownMenuItem
                                        onSelect={() => router.push("/profile")}
                                        className="cursor-pointer gap-2"
                                    >
                                        <UserIcon className="h-4 w-4" />
                                        <span>Profile</span>
                                    </DropdownMenuItem>

                                    <DropdownMenuItem
                                        onSelect={() => router.push("/bookings")}
                                        className="cursor-pointer gap-2"
                                    >
                                        <Ticket className="h-4 w-4" />
                                        <span>My Bookings</span>
                                    </DropdownMenuItem>

                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem
                                        onSelect={handleSignOut}
                                        disabled={isLoggingOut}
                                        className="cursor-pointer gap-2 text-destructive focus:text-destructive"
                                    >
                                        <LogOut className="h-4 w-4" />
                                        <span>{isLoggingOut ? "Logging out..." : "Log out"}</span>
                                    </DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu>
                        </>
                    ) : (
                        <div className="flex items-center gap-3">
                            <Link href="/sign-in" className={buttonVariants({ variant: "ghost", size: "sm" })}>
                                Sign In
                            </Link>
                            <Link href="/sign-up" className={buttonVariants({ size: "sm" })}>
                                Sign Up
                            </Link>
                        </div>
                    )}
                </div>

                {/* Mobile Menu Toggle */}
                <div className="flex items-center md:hidden">
                    <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                        aria-label="Toggle navigation menu"
                    >
                        {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
                    </Button>
                </div>
            </nav>

            {/* Mobile Navigation Dropdown */}
            {mobileMenuOpen && (
                <div className="border-b border-border bg-background px-4 pb-6 pt-2 md:hidden">
                    <ul className="flex flex-col space-y-3">
                        {navLinks.map((link) => (
                            <li key={link.href}>
                                <Link
                                    href={link.href}
                                    onClick={() => setMobileMenuOpen(false)}
                                    className={cn(
                                        "block py-2 text-base font-medium transition-colors",
                                        pathname === link.href ? "text-primary font-semibold" : "text-muted-foreground"
                                    )}
                                >
                                    {link.name}
                                </Link>
                            </li>
                        ))}

                        {user && (user.role === "admin" || user.role === "organizer") && (
                            <li>
                                <Link
                                    href="/events/create"
                                    onClick={() => setMobileMenuOpen(false)}
                                    className="flex items-center gap-2 py-2 text-base font-medium text-primary"
                                >
                                    <PlusCircle className="h-4 w-4" />
                                    <span>Create Event</span>
                                </Link>
                            </li>
                        )}
                    </ul>

                    <div className="mt-6 border-t border-border pt-4">
                        {user ? (
                            <div className="flex flex-col space-y-3">
                                <div className="flex items-center gap-3 py-1">
                                    <UserAvatar
                                        image={user.image}
                                        username={user.username}
                                        email={user.email}
                                        size="sm"
                                    />
                                    <div className="flex flex-col">
                                        <span className="text-sm font-medium">{user.username}</span>
                                        <span className="text-xs text-muted-foreground">{user.email}</span>
                                    </div>
                                </div>

                                <Link
                                    href="/profile"
                                    onClick={() => setMobileMenuOpen(false)}
                                    className={cn(
                                        buttonVariants({ variant: "outline", size: "sm" }),
                                        "justify-start gap-2 w-full"
                                    )}
                                >
                                    <UserIcon className="h-4 w-4" />
                                    <span>Profile</span>
                                </Link>

                                <Button
                                    variant="destructive"
                                    size="sm"
                                    onClick={handleSignOut}
                                    disabled={isLoggingOut}
                                    className="justify-start gap-2 w-full"
                                >
                                    <LogOut className="h-4 w-4" />
                                    <span>{isLoggingOut ? "Logging out..." : "Log Out"}</span>
                                </Button>
                            </div>
                        ) : (
                            <div className="flex flex-col gap-2">
                                <Link
                                    href="/sign-in"
                                    onClick={() => setMobileMenuOpen(false)}
                                    className={cn(buttonVariants(), "w-full text-center")}
                                >
                                    Sign In
                                </Link>
                                <Link
                                    href="/sign-up"
                                    onClick={() => setMobileMenuOpen(false)}
                                    className={cn(buttonVariants({ variant: "outline" }), "w-full text-center")}
                                >
                                    Sign Up
                                </Link>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </header>
    );
}