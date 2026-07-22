import type { Metadata } from "next";
import { Schibsted_Grotesk, Martian_Mono } from "next/font/google";
import "./globals.css";

import LightRays from "@/components/LightRays";
import { Toaster } from "@/components/ui/sonner";

const schibstedGrotesk = Schibsted_Grotesk({
    variable: "--font-schibsted-grotesk",
    subsets: ["latin"],
});

const martianMono = Martian_Mono({
    variable: "--font-martian-mono",
    subsets: ["latin"],
});

export const metadata: Metadata = {
    title: "DevEvent",
    description: "The Hub for Every Dev Event You Mustn't Miss",
};

export default function RootLayout({
                                       children,
                                   }: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="en">
        <body
            className={`${schibstedGrotesk.variable} ${martianMono.variable} bg-background text-foreground min-h-screen antialiased`}
        >
        <div className="absolute inset-0 top-0 -z-10 min-h-screen">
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

        <main className="page-container">{children}</main>

        <Toaster />
        </body>
        </html>
    );
}