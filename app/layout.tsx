// app/layout.tsx
import type { Metadata, Viewport } from "next";
import { Schibsted_Grotesk, Martian_Mono } from "next/font/google";
import { getServerSession } from "next-auth/next";
import { Suspense } from "react";
import "./globals.css";

import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import Navbar from "@/components/Navbar";
import LightRays from "@/components/LightRays";
import { Toaster } from "@/components/ui/sonner";

const schibstedGrotesk = Schibsted_Grotesk({
    variable: "--font-schibsted-grotesk",
    subsets: ["latin"],
    display: "swap",
});

const martianMono = Martian_Mono({
    variable: "--font-martian-mono",
    subsets: ["latin"],
    display: "swap",
});

export const metadata: Metadata = {
    title: {
        default: "DevEvent - The Developer Event Platform",
        template: "%s | DevEvent",
    },
    description: "The Hub for Every Dev Event You Mustn't Miss",
};

export const viewport: Viewport = {
    themeColor: "#000000",
    width: "device-width",
    initialScale: 1,
};

// Async component to isolate dynamic cookie/session fetching
async function NavbarWrapper() {
    const session = await getServerSession(authOptions);

    const user = session?.user
        ? {
            id: (session.user as any)._id || (session.user as any).id || "",
            username: (session.user as any).username || session.user.name || "Developer",
            email: session.user.email || "",
            image: session.user.image || null,
            role: ((session.user as any).role || "user").toLowerCase() as "user" | "admin" | "organizer",
        }
        : null;

    return <Navbar user={user} />;
}

export default function RootLayout({
                                       children,
                                   }: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="en" className="dark scroll-smooth">
        <body
            className={`${schibstedGrotesk.variable} ${martianMono.variable} font-sans bg-background text-foreground min-h-screen antialiased selection:bg-primary selection:text-primary-foreground`}
        >
        {/* Background Visual Effects */}
        <div className="fixed inset-0 -z-10 pointer-events-none min-h-screen overflow-hidden">
            <LightRays
                raysOrigin="top-center"
                raysColor="#5dfeca"
                raysSpeed={0.5}
                lightSpread={0.9}
                rayLength={1.4}
                followMouse={true}
                mouseInfluence={0.02}
                noiseAmount={0}
                distortion={0}
                saturation={0.01}
                pulsating={false}
                fadeDistance={1}
            />
        </div>

        {/* Page Structure with Suspense-wrapped Navbar */}
        <div className="relative flex min-h-screen flex-col">
            <Suspense fallback={<Navbar user={null} />}>
                <NavbarWrapper />
            </Suspense>
            <main className="flex-1">{children}</main>
        </div>

        {/* Toast Notifications */}
        <Toaster
            position="top-right"
            richColors
            closeButton
            duration={4000}
        />
        </body>
        </html>
    );
}