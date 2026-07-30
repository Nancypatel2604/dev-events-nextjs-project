// app/page.tsx
import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { ArrowRight, Calendar } from "lucide-react";

import connectDB from "@/database/mongoose";
import Event, { IEvent } from "@/database/event.model";
import EventCard from "@/components/EventCard";
import { buttonVariants } from "@/components/ui/button";

// Component that fetches dynamic event data from MongoDB
async function UpcomingEvents() {
    // Informs Next.js Dynamic I/O that this component accesses live server data
    await connection();

    await connectDB();

    // Fetch upcoming events sorted by date
    const eventsRaw = await Event.find({})
        .sort({ date: 1 })
        .limit(6)
        .lean<IEvent[]>();

    const events = JSON.parse(JSON.stringify(eventsRaw || []));

    if (!events || events.length === 0) {
        return (
            <div className="text-center py-12 border rounded-xl bg-muted/20 border-border/40">
                <Calendar className="w-10 h-10 mx-auto text-muted-foreground mb-3" />
                <h3 className="text-lg font-semibold">No upcoming events found</h3>
                <p className="text-sm text-muted-foreground mt-1">
                    Check back later or create the first event!
                </p>
            </div>
        );
    }

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-6">
            {events.map((event: any, index: number) => (
                <EventCard
                    key={event.slug || event._id || index}
                    {...event}
                />
            ))}
        </div>
    );
}

// Main Page Component
export default async function Home() {
    return (
        <div className="min-h-screen flex flex-col">
            <main className="flex-1 max-w-7xl w-full mx-auto p-6 space-y-12">
                {/* Hero Section */}
                <section className="text-center py-12 space-y-4">
                    <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight">
                        Discover & Host Amazing <span className="text-primary">Events</span>
                    </h1>

                    <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
                        Connect with people, attend local meetups, or organize your own tech conferences seamlessly.
                    </p>

                    <div className="flex justify-center gap-4 pt-4">
                        <Link
                            href="/sign-in"
                            className={buttonVariants({ size: "lg" })}
                        >
                            <span className="flex items-center gap-2">
                                Get Started <ArrowRight className="w-4 h-4" />
                            </span>
                        </Link>
                    </div>
                </section>

                {/* Upcoming Events Section */}
                <section className="space-y-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <h2 className="text-2xl font-bold">Upcoming Events</h2>
                            <p className="text-sm text-muted-foreground">
                                Explore live events happening near you
                            </p>
                        </div>
                    </div>

                    <Suspense
                        fallback={
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6">
                                {[1, 2, 3].map((i) => (
                                    <div
                                        key={i}
                                        className="h-64 border rounded-xl bg-muted/40 animate-pulse border-border/40"
                                    />
                                ))}
                            </div>
                        }
                    >
                        <UpcomingEvents />
                    </Suspense>
                </section>
            </main>
        </div>
    );
}