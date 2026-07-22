'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import Link from 'next/link';
import { useState } from 'react';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';
import axios, { AxiosError } from 'axios';
import { Loader2 } from 'lucide-react';

import { signInSchema } from '@/app/schemas/signInSchema';
import { ApiResponse } from '@/app/types/ApiResponse';

import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

type SignInData = z.infer<typeof signInSchema>;

export default function SignInPage() {
    const router = useRouter();
    const [isSubmitting, setIsSubmitting] = useState(false);

    const {
        register,
        handleSubmit,
        formState: { errors, touchedFields },
    } = useForm<SignInData>({
        resolver: zodResolver(signInSchema),
        mode: 'onTouched',
        defaultValues: {
            emailOrUsername: '',
            password: '',
        },
    });

    const onSubmit = async (data: SignInData) => {
        setIsSubmitting(true);

        try {
            const response = await axios.post<ApiResponse>('/api/sign-in', data);

            toast.success(response.data.message || 'Signed in successfully!');
            router.replace('/events')
        } catch (error) {
            const axiosError = error as AxiosError<ApiResponse>;

            toast.error(
                axiosError.response?.data.message ??
                'Failed to sign in. Please check your credentials.'
            );
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="flex min-h-screen items-center justify-center px-4">
            <div className="w-full max-w-md rounded-2xl border border-white/10 bg-black/40 p-8 backdrop-blur-md">
                <h1 className="mb-2 text-center text-4xl font-bold">Welcome Back</h1>
                <p className="mb-8 text-center text-gray-400">
                    Sign in to manage your events and bookings.
                </p>

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                    {/* Email or Username */}
                    <div>
                        <label
                            className={`mb-2 block font-medium ${
                                errors.emailOrUsername
                                    ? 'text-red-500'
                                    : touchedFields.emailOrUsername && !errors.emailOrUsername
                                        ? 'text-green-500'
                                        : ''
                            }`}
                        >
                            Email or Username
                        </label>

                        <Input
                            placeholder="Enter email or username"
                            {...register('emailOrUsername')}
                            className={`transition-all ${
                                errors.emailOrUsername
                                    ? 'border-red-500 placeholder:text-red-400 focus-visible:ring-red-500'
                                    : touchedFields.emailOrUsername && !errors.emailOrUsername
                                        ? 'border-green-500 focus-visible:ring-green-500'
                                        : ''
                            }`}
                        />

                        {errors.emailOrUsername && (
                            <p className="mt-2 text-sm text-red-500">
                                {errors.emailOrUsername.message}
                            </p>
                        )}
                    </div>

                    {/* Password */}
                    <div>
                        <div className="mb-2 flex items-center justify-between">
                            <label
                                className={`font-medium ${
                                    errors.password
                                        ? 'text-red-500'
                                        : touchedFields.password && !errors.password
                                            ? 'text-green-500'
                                            : ''
                                }`}
                            >
                                Password
                            </label>
                            <Link
                                href="/forgot-password"
                                className="text-sm text-cyan-400 hover:underline"
                            >
                                Forgot password?
                            </Link>
                        </div>

                        <Input
                            type="password"
                            placeholder="Enter your password"
                            {...register('password')}
                            className={`transition-all ${
                                errors.password
                                    ? 'border-red-500 placeholder:text-red-400 focus-visible:ring-red-500'
                                    : touchedFields.password && !errors.password
                                        ? 'border-green-500 focus-visible:ring-green-500'
                                        : ''
                            }`}
                        />

                        {errors.password && (
                            <p className="mt-2 text-sm text-red-500">
                                {errors.password.message}
                            </p>
                        )}
                    </div>

                    {/* Submit Button */}
                    <Button
                        type="submit"
                        disabled={isSubmitting}
                        className="w-full"
                    >
                        {isSubmitting ? (
                            <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                Signing In...
                            </>
                        ) : (
                            'Sign In'
                        )}
                    </Button>
                </form>

                <div className="mt-6 text-center text-sm text-gray-400">
                    Don&apos;t have an account?{' '}
                    <Link
                        href="/sign-up"
                        className="font-semibold text-cyan-400 hover:underline"
                    >
                        Sign Up
                    </Link>
                </div>
            </div>
        </div>
    );
}