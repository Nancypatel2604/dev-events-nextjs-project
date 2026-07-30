"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Loader2, MailCheck, RotateCw } from "lucide-react";

export default function VerifyEmailCard() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const email = searchParams.get("email") || "";

    const [otp, setOtp] = useState<string[]>(new Array(6).fill(""));
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isResending, setIsResending] = useState(false);
    const [resendCooldown, setResendCooldown] = useState(0);

    const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

    useEffect(() => {
        if (resendCooldown <= 0) return;

        const timer = setInterval(() => {
            setResendCooldown((prev) => prev - 1);
        }, 1000);

        return () => clearInterval(timer);
    }, [resendCooldown]);

    const handleChange = (index: number, value: string) => {
        if (!/^\d*$/.test(value)) return;

        const newOtp = [...otp];
        newOtp[index] = value.slice(-1);
        setOtp(newOtp);

        if (value && index < 5) {
            inputRefs.current[index + 1]?.focus();
        }
    };

    const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === "Backspace" && !otp[index] && index > 0) {
            inputRefs.current[index - 1]?.focus();
        } else if (e.key === "ArrowLeft" && index > 0) {
            inputRefs.current[index - 1]?.focus();
        } else if (e.key === "ArrowRight" && index < 5) {
            inputRefs.current[index + 1]?.focus();
        }
    };

    const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
        e.preventDefault();
        const pastedData = e.clipboardData.getData("text").trim();

        if (/^\d{6}$/.test(pastedData)) {
            const digits = pastedData.split("");
            setOtp(digits);
            inputRefs.current[5]?.focus();
        } else {
            toast.error("Please paste a valid 6-digit numeric OTP.");
        }
    };

    const handleVerify = async (e?: React.FormEvent) => {
        if (e) e.preventDefault();

        const code = otp.join("");
        if (code.length !== 6) {
            toast.error("Please enter the complete 6-digit verification code.");
            return;
        }

        if (!email) {
            toast.error("Email address missing. Please sign up again.");
            return;
        }

        setIsSubmitting(true);

        try {
            const res = await fetch("/api/verify-email", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, code }),
            });

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.message || "Failed to verify email");
            }

            toast.success("Email verified successfully! Redirecting...");
            setTimeout(() => {
                router.push("/sign-in");
            }, 1200);
        } catch (error: unknown) {
            const err = error as Error;
            toast.error(err.message || "Something went wrong. Please try again.");
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleResendOtp = async () => {
        if (resendCooldown > 0 || isResending) return;

        if (!email) {
            toast.error("Email address missing.");
            return;
        }

        setIsResending(true);

        try {
            const res = await fetch("/api/resend-otp", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email }),
            });

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.message || "Failed to resend code");
            }

            toast.success("A new verification code has been sent to your email.");
            setResendCooldown(60);
        } catch (error: unknown) {
            const err = error as Error;
            toast.error(err.message || "Failed to resend code.");
        } finally {
            setIsResending(false);
        }
    };

    return (
        <Card className="w-full max-w-md mx-auto shadow-lg border border-border">
            <CardHeader className="text-center">
                <div className="mx-auto w-12 h-12 bg-primary/10 text-primary rounded-full flex items-center justify-center mb-2">
                    <MailCheck className="w-6 h-6" />
                </div>
                <CardTitle className="text-2xl font-bold">Check your email</CardTitle>
                <CardDescription className="text-sm text-muted-foreground mt-1">
                    We&apos;ve sent a 6-digit verification code to{" "}
                    <span className="font-semibold text-foreground">{email || "your email"}</span>.
                </CardDescription>
            </CardHeader>

            <CardContent>
                <form onSubmit={handleVerify} className="space-y-6">
                    <div className="flex justify-between gap-2 max-w-xs mx-auto">
                        {otp.map((digit, index) => (
                            <input
                                key={index}
                                ref={(el) => {
                                    inputRefs.current[index] = el;
                                }}
                                type="text"
                                inputMode="numeric"
                                maxLength={1}
                                value={digit}
                                onChange={(e) => handleChange(index, e.target.value)}
                                onKeyDown={(e) => handleKeyDown(index, e)}
                                onPaste={handlePaste}
                                disabled={isSubmitting}
                                className="w-11 h-12 text-center text-xl font-bold bg-background border border-input rounded-md focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all disabled:opacity-50"
                            />
                        ))}
                    </div>

                    <Button
                        type="submit"
                        disabled={isSubmitting || otp.join("").length !== 6}
                        className="w-full font-semibold"
                    >
                        {isSubmitting ? (
                            <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Verifying...
                            </>
                        ) : (
                            "Verify Account"
                        )}
                    </Button>
                </form>
            </CardContent>

            <CardFooter className="flex flex-col items-center gap-2 text-sm text-muted-foreground">
                <div>
                    Didn&apos;t receive code?{" "}
                    <button
                        type="button"
                        onClick={handleResendOtp}
                        disabled={resendCooldown > 0 || isResending}
                        className="text-primary font-semibold hover:underline disabled:opacity-50 disabled:no-underline inline-flex items-center gap-1"
                    >
                        {isResending && <RotateCw className="w-3 h-3 animate-spin" />}
                        {resendCooldown > 0
                            ? `Resend in ${resendCooldown}s`
                            : "Click to resend"}
                    </button>
                </div>
            </CardFooter>
        </Card>
    );
}