'use client';

import { useEffect, useState } from "react";
import Link from "next/link";
import BookingCard, { BookingItem } from "@/components/BookingCard";

type Status = "loading" | "success" | "error";

const BookingsPage = () => {
    const [status, setStatus] = useState<Status>("loading");
    const [bookings, setBookings] = useState<BookingItem[]>([]);
    const [error, setError] = useState("");

    useEffect(() => {
        let active = true;

        const fetchBookings = async () => {
            try {
                const response = await fetch("/api/bookings");
                const data = await response.json();

                if (!active) return;

                if (!response.ok) {
                    setError(data?.message ?? "Failed to load bookings");
                    setStatus("error");
                    return;
                }

                setBookings(Array.isArray(data.bookings) ? data.bookings : []);
                setStatus("success");
            } catch {
                if (!active) return;
                setError("Network error while loading bookings. Please try again.");
                setStatus("error");
            }
        };

        fetchBookings();

        return () => {
            active = false;
        };
    }, []);

    // Helper to handle client-side booking cancellation updates
    const handleBookingCancelled = (bookingId: string) => {
        setBookings((prev) => prev.filter((item) => item._id !== bookingId));
    };

    return (
        <section className="py-8">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">My Bookings</h1>
                    <p className="text-sm text-muted-foreground mt-1">
                        View and manage all your registered event tickets
                    </p>
                </div>
            </div>

            <div className="mt-8">
                {/* Loading State: Skeleton Grid */}
                {status === "loading" && (
                    <div className="events grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                        {[1, 2, 3].map((n) => (
                            <div
                                key={n}
                                className="h-[280px] w-full animate-pulse rounded-xl border border-border/50 bg-card/50 p-6"
                            />
                        ))}
                    </div>
                )}

                {/* Error State */}
                {status === "error" && (
                    <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-6 text-center text-red-400">
                        <p>{error}</p>
                        <button
                            onClick={() => window.location.reload()}
                            className="mt-4 rounded-lg bg-red-500/20 px-4 py-2 text-xs font-semibold hover:bg-red-500/30 transition-colors"
                        >
                            Retry
                        </button>
                    </div>
                )}

                {/* Empty State */}
                {status === "success" && bookings.length === 0 && (
                    <div className="rounded-xl border border-border bg-card/40 p-12 text-center">
                        <h3 className="text-xl font-semibold">No bookings found</h3>
                        <p className="mt-2 text-sm text-muted-foreground">
                            You haven't registered for any tech events yet.
                        </p>
                        <Link
                            href="/events"
                            className="mt-6 inline-block rounded-lg bg-primary px-6 py-2.5 text-sm font-bold text-primary-foreground hover:opacity-90 transition-opacity"
                        >
                            Explore Events
                        </Link>
                    </div>
                )}

                {/* Success State with Items */}
                {status === "success" && bookings.length > 0 && (
                    <ul className="events grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                        {bookings.map((booking) => (
                            <li key={booking._id}>
                                <BookingCard
                                    booking={booking}
                                    onCancel={() => handleBookingCancelled(booking._id)}
                                />
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </section>
    );
};

export default BookingsPage;
