"use client";

import { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Eye, EyeOff, Loader2, Lock } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";

import {
    resetPasswordSchema,
    type ResetPasswordSchema,
} from "@/app/schemas/resetPasswordSchema";

import type { ApiResponse } from "@/app/types/ApiResponse";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

function ResetPasswordForm() {
    const router = useRouter();
    const searchParams = useSearchParams();

    const token = searchParams.get("token") || "";
    const rawEmail = searchParams.get("email") || "";
    const email = decodeURIComponent(rawEmail);

    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm<ResetPasswordSchema>({
        resolver: zodResolver(resetPasswordSchema),
        defaultValues: {
            password: "",
            confirmPassword: "",
        },
    });

    const onSubmit = async (values: ResetPasswordSchema) => {
        if (!token) {
            toast.error("Invalid or missing reset token.");
            return;
        }

        setLoading(true);

        try {
            const response = await fetch("/api/reset-password", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    token,
                    email,
                    password: values.password,
                }),
            });

            const data: ApiResponse = await response.json();

            if (!response.ok) {
                toast.error(data.message || "Failed to reset password.");
                return;
            }

            toast.success(data.message || "Password updated successfully!");

            setTimeout(() => {
                router.push("/sign-in");
            }, 1500);
        } catch {
            toast.error("Something went wrong. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-card">
            <div className="auth-header">
                <Lock className="auth-icon" />
                <h1>Reset Password</h1>
                <p>Enter your new password below.</p>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="auth-form">
                <div className="form-group">
                    <label htmlFor="password">New Password</label>
                    <div className="password-input">
                        <Input
                            id="password"
                            type={showPassword ? "text" : "password"}
                            placeholder="Enter new password"
                            autoComplete="new-password"
                            {...register("password")}
                        />
                        <button
                            type="button"
                            onClick={() => setShowPassword((prev) => !prev)}
                        >
                            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                        </button>
                    </div>
                    {errors.password && (
                        <p className="form-error">{errors.password.message}</p>
                    )}
                </div>

                <div className="form-group">
                    <label htmlFor="confirmPassword">Confirm Password</label>
                    <div className="password-input">
                        <Input
                            id="confirmPassword"
                            type={showConfirmPassword ? "text" : "password"}
                            placeholder="Confirm password"
                            autoComplete="new-password"
                            {...register("confirmPassword")}
                        />
                        <button
                            type="button"
                            onClick={() =>
                                setShowConfirmPassword((prev) => !prev)
                            }
                        >
                            {showConfirmPassword ? (
                                <EyeOff size={18} />
                            ) : (
                                <Eye size={18} />
                            )}
                        </button>
                    </div>
                    {errors.confirmPassword && (
                        <p className="form-error">{errors.confirmPassword.message}</p>
                    )}
                </div>

                <Button type="submit" disabled={loading} className="w-full">
                    {loading ? (
                        <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Updating...
                        </>
                    ) : (
                        "Reset Password"
                    )}
                </Button>

                <p className="auth-footer">
                    Remember your password? <Link href="/sign-in">Sign In</Link>
                </p>
            </form>
        </div>
    );
}

export default function ResetPasswordPage() {
    return (
        <main className="auth-page">
            <Suspense
                fallback={
                    <div className="flex justify-center p-8 text-gray-400">
                        Loading reset options...
                    </div>
                }
            >
                <ResetPasswordForm />
            </Suspense>
        </main>
    );
}