'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import axios, { AxiosError } from 'axios';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';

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
        mode: 'onChange',
        defaultValues: {
            email: '',
            password: '',
        },
    });

    const onSubmit = async (data: SignInData) => {
        setIsSubmitting(true);

        try {
            const response = await axios.post<ApiResponse>(
                '/api/sign-in',
                data
            );

            toast.success(response.data.message);

            router.replace('/');
        } catch (error) {
            const axiosError = error as AxiosError<ApiResponse>;

            toast.error(
                axiosError.response?.data.message ??
                'Invalid email or password'
            );
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="flex min-h-screen items-center justify-center px-4">
            <div className="w-full max-w-md rounded-2xl border border-white/10 bg-black/40 p-8 backdrop-blur-md">

                <h1 className="mb-2 text-center text-4xl font-bold">
                    Welcome Back
                </h1>

                <p className="mb-8 text-center text-gray-400">
                    Sign in to continue
                </p>

                <form
                    onSubmit={handleSubmit(onSubmit)}
                    className="space-y-6"
                >

                    {/* Email */}

                    <div>
                        <label
                            className={`mb-2 block font-medium ${
                                errors.email
                                    ? 'text-red-500'
                                    : touchedFields.email
                                        ? 'text-green-500'
                                        : ''
                            }`}
                        >
                            Email
                        </label>

                        <Input
                            type="email"
                            placeholder="Enter your email"
                            {...register('email')}
                            className={`transition-all ${
                                errors.email
                                    ? 'border-red-500 placeholder:text-red-400 focus-visible:ring-red-500'
                                    : touchedFields.email
                                        ? 'border-green-500 placeholder:text-green-400 focus-visible:ring-green-500'
                                        : ''
                            }`}
                        />

                        {errors.email && (
                            <p className="mt-2 text-sm text-red-500">
                                {errors.email.message}
                            </p>
                        )}

                        {!errors.email && touchedFields.email && (
                            <p className="mt-2 text-sm text-green-500">
                                ✓ Valid email
                            </p>
                        )}
                    </div>

                    {/* Password */}

                    <div>
                        <label
                            className={`mb-2 block font-medium ${
                                errors.password
                                    ? 'text-red-500'
                                    : touchedFields.password
                                        ? 'text-green-500'
                                        : ''
                            }`}
                        >
                            Password
                        </label>

                        <Input
                            type="password"
                            placeholder="Enter your password"
                            {...register('password')}
                            className={`transition-all ${
                                errors.password
                                    ? 'border-red-500 placeholder:text-red-400 focus-visible:ring-red-500'
                                    : touchedFields.password
                                        ? 'border-green-500 placeholder:text-green-400 focus-visible:ring-green-500'
                                        : ''
                            }`}
                        />

                        {errors.password && (
                            <p className="mt-2 text-sm text-red-500">
                                {errors.password.message}
                            </p>
                        )}

                        {!errors.password && touchedFields.password && (
                            <p className="mt-2 text-sm text-green-500">
                                ✓ Password looks good
                            </p>
                        )}
                    </div>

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
                    Don't have an account?{' '}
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