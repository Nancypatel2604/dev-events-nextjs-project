'use client';

import { useEffect, useState } from "react";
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
                setError("Network error. Please try again.");
                setStatus("error");
            }
        };

        fetchBookings();

        return () => {
            active = false;
        };
    }, []);

    return (
        <section>
            <h3>All Bookings</h3>

            <div className="mt-10">
                {status === "loading" && (
                    <p className="text-light-200">Loading bookings...</p>
                )}

                {status === "error" && (
                    <p className="text-red-400">{error}</p>
                )}

                {status === "success" && bookings.length === 0 && (
                    <p className="text-light-200">
                        No bookings yet. Book an event to see it here.
                    </p>
                )}

                {status === "success" && bookings.length > 0 && (
                    <ul className="events">
                        {bookings.map((booking) => (
                            <li key={booking._id}>
                                <BookingCard booking={booking} />
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </section>
    );
};

export default BookingsPage;
