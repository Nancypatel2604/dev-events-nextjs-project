"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Mail, ArrowLeft, Loader2, CheckCircle2, RotateCw } from "lucide-react";

export default function ForgotPasswordForm() {
    const [email, setEmail] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isSubmitted, setIsSubmitted] = useState(false);
    const [resendCooldown, setResendCooldown] = useState(0);

    // Handle Resend Cooldown Countdown
    useEffect(() => {
        if (resendCooldown <= 0) return;

        const timer = setInterval(() => {
            setResendCooldown((prev) => prev - 1);
        }, 1000);

        return () => clearInterval(timer);
    }, [resendCooldown]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            toast.error("Please enter a valid email address.");
            return;
        }

        setIsSubmitting(true);

        try {
            const res = await fetch("/api/forgot-password", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email }),
            });

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.message || "Failed to process request.");
            }

            setIsSubmitted(true);
            setResendCooldown(60);
            toast.success("Password reset instructions sent!");
        } catch (error: any) {
            toast.error(error.message || "Something went wrong. Please try again.");
        } finally {
            setIsSubmitting(false);
        }
    };

    if (isSubmitted) {
        return (
            <Card className="w-full max-w-md mx-auto shadow-lg border border-border">
                <CardHeader className="text-center">
                    <div className="mx-auto w-12 h-12 bg-emerald-500/10 text-emerald-600 rounded-full flex items-center justify-center mb-2">
                        <CheckCircle2 className="w-6 h-6" />
                    </div>
                    <CardTitle className="text-2xl font-bold">Check your inbox</CardTitle>
                    <CardDescription className="mt-1">
                        We sent a password reset link to{" "}
                        <span className="font-semibold text-foreground">{email}</span>.
                    </CardDescription>
                </CardHeader>

                <CardContent className="space-y-4 text-center">
                    <p className="text-sm text-muted-foreground">
                        Didn&apos;t receive the email? Check your spam folder or request a new link below.
                    </p>

                    <Button
                        variant="outline"
                        onClick={handleSubmit}
                        disabled={resendCooldown > 0 || isSubmitting}
                        className="w-full font-medium"
                    >
                        {isSubmitting ? (
                            <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Sending...
                            </>
                        ) : resendCooldown > 0 ? (
                            `Resend link in ${resendCooldown}s`
                        ) : (
                            <>
                                <RotateCw className="mr-2 h-4 w-4" /> Resend Reset Link
                            </>
                        )}
                    </Button>
                </CardContent>

                <CardFooter className="justify-center border-t border-border pt-4">
                    <Link
                        href="/sign-in"
                        className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors font-medium"
                    >
                        <ArrowLeft className="w-4 h-4" /> Back to Sign In
                    </Link>
                </CardFooter>
            </Card>
        );
    }

    return (
        <Card className="w-full max-w-md mx-auto shadow-lg border border-border">
            <CardHeader className="text-center">
                <div className="mx-auto w-12 h-12 bg-primary/10 text-primary rounded-full flex items-center justify-center mb-2">
                    <Mail className="w-6 h-6" />
                </div>
                <CardTitle className="text-2xl font-bold">Forgot Password?</CardTitle>
                <CardDescription className="mt-1">
                    No worries! Enter your registered email address below and we&apos;ll send you a password reset link.
                </CardDescription>
            </CardHeader>

            <CardContent>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="email">Email Address</Label>
                        <Input
                            id="email"
                            type="email"
                            placeholder="you@example.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            disabled={isSubmitting}
                            required
                            autoFocus
                        />
                    </div>

                    <Button
                        type="submit"
                        disabled={isSubmitting || !email}
                        className="w-full font-semibold"
                    >
                        {isSubmitting ? (
                            <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Sending Link...
                            </>
                        ) : (
                            "Send Reset Link"
                        )}
                    </Button>
                </form>
            </CardContent>

            <CardFooter className="justify-center border-t border-border pt-4">
                <Link
                    href="/sign-in"
                    className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors font-medium"
                >
                    <ArrowLeft className="w-4 h-4" /> Back to Sign In
                </Link>
            </CardFooter>
        </Card>
    );
}