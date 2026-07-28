"use client";

import { useState } from "react";
import Link from "next/link";
import { Loader2, Mail } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";

import { forgotPasswordSchema, type ForgotPasswordSchema } from "@/schemas/forgotPasswordSchema";
import type { ApiResponse } from "@/types/ApiResponse";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function ForgotPasswordPage() {
    const [loading, setLoading] = useState(false);
    const [emailSent, setEmailSent] = useState(false);

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm<ForgotPasswordSchema>({
        resolver: zodResolver(forgotPasswordSchema),
        defaultValues: {
            email: "",
        },
    });

    const onSubmit = async (values: ForgotPasswordSchema) => {
        setLoading(true);

        try {
            const response = await fetch("/api/forgot-password", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(values),
            });

            const data: ApiResponse = await response.json();

            if (!response.ok) {
                toast.error(data.message);
                return;
            }

            setEmailSent(true);
            toast.success(data.message);
        } catch (error) {
            console.error(error);

            toast.error(
                "Unable to process your request. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <main className="auth-page">
            <div className="auth-card">

                {!emailSent ? (
                    <>
                        <div className="auth-header">
                            <h1>Forgot Password</h1>

                            <p>
                                Enter your registered email address and we'll
                                send you a password reset link.
                            </p>
                        </div>

                        <form
                            onSubmit={handleSubmit(onSubmit)}
                            className="auth-form"
                        >
                            <div className="form-group">
                                <label htmlFor="email">
                                    Email Address
                                </label>

                                <Input
                                    id="email"
                                    type="email"
                                    autoComplete="email"
                                    placeholder="Enter your email"
                                    {...register("email")}
                                />

                                {errors.email && (
                                    <p className="form-error">
                                        {errors.email.message}
                                    </p>
                                )}
                            </div>

                            <Button
                                type="submit"
                                disabled={loading}
                                className="w-full"
                            >
                                {loading ? (
                                    <>
                                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                        Sending...
                                    </>
                                ) : (
                                    "Send Reset Link"
                                )}
                            </Button>
                        </form>

                        <p className="auth-footer">
                            Remember your password?{" "}
                            <Link href="/sign-in">
                                Sign In
                            </Link>
                        </p>
                    </>
                ) : (
                    <div className="success-state">
                        <Mail className="success-icon" />

                        <h2>Check your inbox</h2>

                        <p>
                            If an account exists with this email address,
                            we've sent a password reset link.
                        </p>

                        <Link href="/sign-in">
                            <Button className="w-full">
                                Back to Sign In
                            </Button>
                        </Link>
                    </div>
                )}

            </div>
        </main>
    );
}