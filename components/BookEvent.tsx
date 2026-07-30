"use client";

import { useState, useEffect } from "react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import LoadingButton from "@/components/LoadingButton";
import { CheckCircle2, Ticket, AlertCircle } from "lucide-react";

interface BookEventProps {
    // ObjectId of the event this form books
    eventId: string;
    // Support both naming conventions and optional null/undefined types
    userEmail?: string | null;
    userName?: string | null;
    defaultEmail?: string | null;
    defaultName?: string | null;
}

type Status = "idle" | "loading" | "success" | "error";

export default function BookEvent({
                                      eventId,
                                      userEmail,
                                      userName,
                                      defaultEmail = "",
                                      defaultName = "",
                                  }: BookEventProps) {
    const initialEmail = userEmail || defaultEmail || "";
    const initialName = userName || defaultName || "";

    const [email, setEmail] = useState(initialEmail);
    const [name, setName] = useState(initialName);
    const [status, setStatus] = useState<Status>("idle");
    const [error, setError] = useState("");

    // Auto-populate input fields once session loads
    useEffect(() => {
        if (userEmail && !email) setEmail(userEmail);
        if (userName && !name) setName(userName);
    }, [userEmail, userName]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!name.trim()) {
            toast.error("Please enter your full name.");
            return;
        }

        if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            toast.error("Please enter a valid email address.");
            return;
        }

        setStatus("loading");
        setError("");

        try {
            const response = await fetch("/api/bookings", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    eventId,
                    name: name.trim(),
                    email: email.trim(),
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                const errorMsg =
                    data?.message ?? "Something went wrong. Please try again.";
                setError(errorMsg);
                setStatus("error");
                toast.error(errorMsg);
                return;
            }

            setStatus("success");
            toast.success("Event booked successfully!");
        } catch {
            const networkErr = "Network error. Please try again.";
            setError(networkErr);
            setStatus("error");
            toast.error(networkErr);
        }
    };

    const handleReset = () => {
        setStatus("idle");
        setError("");
        setName(initialName);
        setEmail(initialEmail);
    };

    if (status === "success") {
        return (
            <Card className="w-full border-emerald-500/30 bg-emerald-500/5 shadow-md">
                <CardContent className="flex flex-col items-center justify-center p-6 text-center space-y-3">
                    <div className="rounded-full bg-emerald-500/10 p-3 text-emerald-600">
                        <CheckCircle2 className="h-8 w-8" />
                    </div>
                    <CardTitle className="text-xl font-bold text-foreground">
                        Spot Reserved!
                    </CardTitle>
                    <CardDescription className="text-sm text-muted-foreground">
                        Thank you for booking your spot. A confirmation email has been sent to{" "}
                        <span className="font-semibold text-foreground">{email}</span>.
                    </CardDescription>

                    <button
                        type="button"
                        onClick={handleReset}
                        className="mt-2 text-xs font-semibold text-primary hover:underline focus:outline-none"
                    >
                        Book Another Ticket
                    </button>
                </CardContent>
            </Card>
        );
    }

    return (
        <Card className="w-full border border-border shadow-md">
            <CardHeader>
                <div className="flex items-center gap-2 text-primary">
                    <Ticket className="h-5 w-5" />
                    <CardTitle className="text-xl font-bold">Reserve Your Spot</CardTitle>
                </div>
                <CardDescription>
                    Book your ticket now to secure your attendance at this event.
                </CardDescription>
            </CardHeader>

            <CardContent>
                <form onSubmit={handleSubmit} className="space-y-4">
                    {/* Full Name */}
                    <div className="space-y-2">
                        <Label htmlFor="name">Full Name</Label>
                        <Input
                            id="name"
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            disabled={status === "loading"}
                            placeholder="Enter your full name"
                            required
                        />
                    </div>

                    {/* Email Address */}
                    <div className="space-y-2">
                        <Label htmlFor="email">Email Address</Label>
                        <Input
                            id="email"
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            disabled={status === "loading"}
                            placeholder="Enter your email address"
                            required
                        />
                    </div>

                    {/* Error Notice */}
                    {status === "error" && error && (
                        <div className="flex items-center gap-2 rounded-lg bg-destructive/10 p-3 text-xs text-destructive font-medium">
                            <AlertCircle className="h-4 w-4 shrink-0" />
                            <span>{error}</span>
                        </div>
                    )}

                    {/* Submit Button */}
                    <LoadingButton
                        type="submit"
                        isLoading={status === "loading"}
                        loadingText="Reserving Spot..."
                        className="w-full font-semibold"
                    >
                        Submit Booking
                    </LoadingButton>
                </form>
            </CardContent>
        </Card>
    );
}