import Link from "next/link";
import Image from "next/image";
import { Sparkles, Calendar, Users, Code2 } from "lucide-react";

export default function AuthLayout({
                                       children,
                                   }: {
    children: React.ReactNode;
}) {
    return (
        <div className="flex min-h-screen w-full bg-background">
            {/* Left Panel: Aesthetic Branding & Social Proof (Hidden on small screens) */}
            <div className="relative hidden w-1/2 flex-col justify-between bg-zinc-900 p-10 text-white lg:flex border-r border-zinc-800 overflow-hidden">
                {/* Background Decorative Mesh Pattern */}
                <div className="absolute inset-0 bg-[linear-gradient(to_right,#1f2937_1px,transparent_1px),linear-gradient(to_bottom,#1f2937_1px,transparent_1px)] bg-[size:3rem_3rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)] opacity-30" />

                {/* Top Logo */}
                <div className="relative z-10 flex items-center gap-2">
                    <Link href="/" className="flex items-center gap-2.5 transition-opacity hover:opacity-90">
                        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-md">
                            <Code2 className="h-5 w-5" />
                        </div>
                        <span className="text-xl font-bold tracking-tight text-white">DevEvent</span>
                    </Link>
                </div>

                {/* Hero Copy & Feature Pillars */}
                <div className="relative z-10 max-w-lg space-y-6">
                    <div className="inline-flex items-center gap-2 rounded-full bg-zinc-800/80 px-3 py-1 text-xs font-medium text-primary-foreground border border-zinc-700/50 backdrop-blur">
                        <Sparkles className="h-3.5 w-3.5 text-primary" />
                        <span>The #1 Developer Event Platform</span>
                    </div>

                    <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl leading-tight">
                        Discover & Host World-Class Tech Conferences
                    </h1>

                    <p className="text-sm text-zinc-400 leading-relaxed">
                        Connect with top developers, organizers, and tech enthusiasts. Stay up-to-date with hackathons, workshops, and developer meetups around the globe.
                    </p>

                    <div className="grid grid-cols-2 gap-4 pt-2">
                        <div className="flex items-center gap-3 rounded-xl border border-zinc-800 bg-zinc-900/50 p-3.5">
                            <div className="rounded-lg bg-primary/10 p-2 text-primary">
                                <Calendar className="h-4 w-4" />
                            </div>
                            <div className="text-left">
                                <p className="text-xs font-medium text-zinc-400">Monthly Events</p>
                                <p className="text-sm font-bold text-white">500+</p>
                            </div>
                        </div>

                        <div className="flex items-center gap-3 rounded-xl border border-zinc-800 bg-zinc-900/50 p-3.5">
                            <div className="rounded-lg bg-primary/10 p-2 text-primary">
                                <Users className="h-4 w-4" />
                            </div>
                            <div className="text-left">
                                <p className="text-xs font-medium text-zinc-400">Active Developers</p>
                                <p className="text-sm font-bold text-white">50,000+</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Bottom Testimonial / Footer Tag */}
                <div className="relative z-10 border-t border-zinc-800/80 pt-6">
                    <p className="text-xs text-zinc-500">
                        &copy; {new Date().getFullYear()} DevEvent Inc. Built for developers by developers.
                    </p>
                </div>
            </div>

            {/* Right Panel: Authentication Form Container */}
            <div className="flex flex-1 flex-col justify-center px-4 py-12 sm:px-6 lg:flex-none lg:px-20 xl:px-24">
                {/* Mobile Logo View Header */}
                <div className="mx-auto mb-8 flex w-full max-w-sm justify-center lg:hidden">
                    <Link href="/" className="flex items-center gap-2">
                        <Image
                            src="/icons/logo.png"
                            alt="DevEvent Logo"
                            width={32}
                            height={32}
                            priority
                            className="object-contain"
                        />
                        <span className="text-2xl font-bold tracking-tight text-foreground">
              DevEvent
            </span>
                    </Link>
                </div>

                {/* Dynamic Auth Page Content */}
                <main className="mx-auto w-full max-w-sm lg:w-96">
                    {children}
                </main>
            </div>
        </div>
    );
}