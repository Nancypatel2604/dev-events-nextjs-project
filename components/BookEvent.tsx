'use client';

import { useState } from "react";

interface Props {
    // ObjectId of the event this form books, forwarded from the details page.
    eventId: string;
}

type Status = "idle" | "loading" | "success" | "error";

const BookEvent = ({ eventId }: Props) => {
    const [email, setEmail] = useState("");
    const [name, setName] = useState("");
    const [status, setStatus] = useState<Status>("idle");
    const [error, setError] = useState("");

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        setStatus("loading");
        setError("");

        try {
            const response = await fetch("/api/bookings", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ eventId,name, email }),
            });

            const data = await response.json();

            if (!response.ok) {
                setError(data?.message ?? "Something went wrong. Please try again.");
                setStatus("error");
                return;
            }

            setStatus("success");
            setName("");
            setEmail("");
        } catch {
            setError("Network error. Please try again.");
            setStatus("error");
        }
    };

    if (status === "success") {
        return (
            <div id="book-event">
                <p className="text-sm">Thank you for booking your spot!</p>
            </div>
        );
    }

    return (
        <div id="book-event">
            <form onSubmit={handleSubmit}>

                <div>
                    <label htmlFor="name">Full Name</label>
                    <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        id="name"
                        required
                        disabled={status === "loading"}
                        placeholder="Enter your full name"
                    />
                </div>

                <div>
                    <label htmlFor="email">Email Address</label>
                    <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        id="email"
                        required
                        disabled={status === "loading"}
                        placeholder="Enter your email address"
                    />
                </div>

                {status === "error" && (
                    <p className="text-sm text-red-400">{error}</p>
                )}

                <button
                    type="submit"
                    className="button-submit"
                    disabled={status === "loading"}
                >
                    {status === "loading" ? "Booking..." : "Submit"}
                </button>
            </form>
        </div>
    );
};

export default BookEvent;
