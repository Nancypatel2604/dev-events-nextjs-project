"use client";

import { useState } from "react";
import Link from "next/link";
import { Loader2, Mail } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";

import {
    forgotPasswordSchema,
    type ForgotPasswordInput,
} from "@/app/schemas/resetPasswordSchema";

import type { ApiResponse } from "@/app/types/ApiResponse";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function ForgotPasswordPage() {
    const [loading, setLoading] = useState(false);
    const [emailSent, setEmailSent] = useState(false);

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm<ForgotPasswordInput>({
        resolver: zodResolver(forgotPasswordSchema),
        defaultValues: {
            email: "",
        },
    });

    const onSubmit = async (values: ForgotPasswordInput) => {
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
                toast.error(data.message || "Failed to process request.");
                return;
            }

            setEmailSent(true);
            toast.success(data.message || "Reset link sent!");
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
        <main className="auth-page flex min-h-screen items-center justify-center px-4">
            <div className="auth-card w-full max-w-md rounded-2xl border border-white/10 bg-black/40 p-8 backdrop-blur-md">

                {!emailSent ? (
                    <>
                        <div className="auth-header mb-6 text-center">
                            <h1 className="text-3xl font-bold">Forgot Password</h1>
                            <p className="mt-2 text-sm text-gray-400">
                                Enter your registered email address and we&apos;ll
                                send you a password reset link.
                            </p>
                        </div>

                        <form
                            onSubmit={handleSubmit(onSubmit)}
                            className="auth-form space-y-6"
                        >
                            <div className="form-group space-y-2">
                                <label
                                    htmlFor="email"
                                    className="block font-medium text-gray-200"
                                >
                                    Email Address
                                </label>

                                <Input
                                    id="email"
                                    type="email"
                                    autoComplete="email"
                                    placeholder="Enter your email"
                                    {...register("email")}
                                    className="transition-all"
                                />

                                {errors.email && (
                                    <p className="form-error text-sm text-red-500">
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

                        <p className="auth-footer mt-6 text-center text-sm text-gray-400">
                            Remember your password?{" "}
                            <Link href="/sign-in" className="font-semibold text-cyan-400 hover:underline">
                                Sign In
                            </Link>
                        </p>
                    </>
                ) : (
                    <div className="success-state flex flex-col items-center text-center">
                        <Mail className="success-icon mb-4 h-12 w-12 text-cyan-400" />

                        <h2 className="text-2xl font-bold">Check your inbox</h2>

                        <p className="mt-2 mb-6 text-sm text-gray-400">
                            If an account exists with this email address,
                            we&apos;ve sent a password reset link.
                        </p>

                        <Link href="/sign-in" className="w-full">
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