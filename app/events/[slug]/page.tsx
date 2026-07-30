// app/events/[slug]/page.tsx
import { getServerSession } from "next-auth/next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Calendar, MapPin, Tag, ArrowLeft, Lock } from "lucide-react";

import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import connectDB from "@/database/mongoose";
import Event, { IEvent } from "@/database/event.model";
import BookEvent from "@/components/BookEvent";
import { buttonVariants } from "@/components/ui/button";

interface EventPageProps {
    params: Promise<{
        slug: string;
    }>;
}

export default async function EventDetailsPage({ params }: EventPageProps) {
    const { slug } = await params;

    await connectDB();

    // 1. Fetch Event Details from MongoDB
    const eventDoc = await Event.findOne({ slug }).lean<IEvent>();

    if (!eventDoc) {
        notFound();
    }

    const event = JSON.parse(JSON.stringify(eventDoc));

    // 2. Fetch User Session
    const session = await getServerSession(authOptions);

    // 3. Date & Availability Checks
    const eventDate = new Date(event.date);
    const isPastEvent = !isNaN(eventDate.getTime()) && eventDate < new Date();
    const isSoldOut = (event.bookedSeats ?? 0) >= (event.totalSeats ?? 100);

    return (
        <main className="max-w-7xl mx-auto px-4 py-8 md:py-12 space-y-8">
            {/* Back Button */}
            <Link
                href="/events"
                className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
                <ArrowLeft className="w-4 h-4" />
                Back to Events
            </Link>

            {/* Event Header Banner */}
            <div className="relative w-full h-64 md:h-96 rounded-2xl overflow-hidden border border-border/40 shadow-lg">
                <Image
                    src={event.image || "/images/event-placeholder.png"}
                    alt={event.title}
                    fill
                    className="object-cover"
                    priority
                />
                <div className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-transparent" />
                <div className="absolute bottom-6 left-6 right-6">
                    <div className="flex flex-wrap items-center gap-2 mb-3">
                        <span className="bg-primary/20 text-primary border border-primary/30 text-xs font-semibold px-3 py-1 rounded-full uppercase tracking-wider">
                            {event.category || "Tech Event"}
                        </span>
                        {isPastEvent && (
                            <span className="bg-yellow-500/20 text-yellow-400 border border-yellow-500/30 text-xs font-semibold px-3 py-1 rounded-full">
                                Ended
                            </span>
                        )}
                        {isSoldOut && !isPastEvent && (
                            <span className="bg-red-500/20 text-red-400 border border-red-500/30 text-xs font-semibold px-3 py-1 rounded-full">
                                Sold Out
                            </span>
                        )}
                    </div>
                    <h1 className="text-2xl md:text-4xl font-extrabold text-foreground tracking-tight">
                        {event.title}
                    </h1>
                </div>
            </div>

            {/* Content & Booking Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Left Column: Event Overview & Details */}
                <div className="lg:col-span-2 space-y-8">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 rounded-xl border border-border/40 bg-card/50 text-sm">
                        <div className="flex items-center gap-3">
                            <Calendar className="w-5 h-5 text-primary" />
                            <div>
                                <p className="text-muted-foreground text-xs">Date & Time</p>
                                <p className="font-semibold text-foreground">
                                    {eventDate.toLocaleDateString("en-US", {
                                        weekday: "short",
                                        month: "short",
                                        day: "numeric",
                                        year: "numeric",
                                    })}
                                </p>
                            </div>
                        </div>

                        <div className="flex items-center gap-3">
                            <MapPin className="w-5 h-5 text-primary" />
                            <div>
                                <p className="text-muted-foreground text-xs">Location</p>
                                <p className="font-semibold text-foreground">
                                    {event.location || "Online"}
                                </p>
                            </div>
                        </div>

                        <div className="flex items-center gap-3">
                            <Tag className="w-5 h-5 text-primary" />
                            <div>
                                <p className="text-muted-foreground text-xs">Price</p>
                                <p className="font-semibold text-foreground">
                                    {event.price && event.price > 0
                                        ? `$${event.price}`
                                        : "Free"}
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="space-y-4">
                        <h2 className="text-xl font-bold text-foreground">About This Event</h2>
                        <p className="text-muted-foreground leading-relaxed whitespace-pre-line">
                            {event.description}
                        </p>
                    </div>
                </div>

                {/* Right Column: Protected Booking Card */}
                <aside className="space-y-6">
                    <div className="rounded-2xl border border-border/50 bg-card p-6 shadow-xl space-y-6">
                        <div className="flex items-center justify-between pb-4 border-b border-border/40">
                            <h2 className="text-lg font-bold text-foreground">Reserve Your Spot</h2>
                            <span className="text-xs text-muted-foreground">
                                {(event.totalSeats ?? 100) - (event.bookedSeats ?? 0)} seats left
                            </span>
                        </div>

                        {/* 1. Unauthenticated State */}
                        {!session?.user ? (
                            <div className="space-y-4 text-center py-2">
                                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto text-primary">
                                    <Lock className="w-6 h-6" />
                                </div>
                                <div className="space-y-1">
                                    <h3 className="font-semibold text-foreground">Sign in Required</h3>
                                    <p className="text-xs text-muted-foreground">
                                        You must be signed in to book a ticket for this event.
                                    </p>
                                </div>
                                <Link
                                    href={`/sign-in?callbackUrl=/events/${slug}`}
                                    className={buttonVariants({ className: "w-full gap-2" })}
                                >
                                    Sign In to Book
                                </Link>
                            </div>
                        ) : isPastEvent ? (
                            /* 2. Past Event State */
                            <div className="p-4 rounded-xl bg-yellow-500/10 border border-yellow-500/20 text-center text-xs font-semibold text-yellow-400">
                                This event has already taken place.
                            </div>
                        ) : isSoldOut ? (
                            /* 3. Sold Out State */
                            <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-center text-xs font-semibold text-red-400">
                                This event is fully booked.
                            </div>
                        ) : (
                            /* 4. Logged-in & Available State */
                            <BookEvent
                                eventId={String(event._id)}
                                userEmail={session.user.email}
                                userName={(session.user as any).username || session.user.name}
                            />
                        )}
                    </div>
                </aside>
            </div>
        </main>
    );
}
