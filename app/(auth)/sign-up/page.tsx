'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useDebounceValue } from 'usehooks-ts';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';
import axios, { AxiosError } from 'axios';
import { Loader2 } from 'lucide-react';

import { signUpSchema } from '@/app/schemas/signUpSchema';
import { ApiResponse } from '@/app/types/ApiResponse';

import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

type SignUpData = z.infer<typeof signUpSchema>;

export default function SignUpPage() {
    const router = useRouter();

    const [usernameMessage, setUsernameMessage] = useState('');
    const [isCheckingUsername, setIsCheckingUsername] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const {
        register,
        handleSubmit,
        watch,
        formState: {errors},
    } = useForm<SignUpData>({
        resolver: zodResolver(signUpSchema),
        mode: 'onChange',
        defaultValues: {
            username: '',
            email: '',
            password: '',
        },
    });

    const username = watch('username');
    const email = watch('email');
    const password = watch('password');

    const [debouncedUsername] = useDebounceValue(username, 400);

    useEffect(() => {
        if (!debouncedUsername) {
            setUsernameMessage('');
            return;
        }

        const checkUsername = async () => {
            setIsCheckingUsername(true);

            try {
                const response = await axios.get<ApiResponse>(
                    `/api/check-username-unique?username=${debouncedUsername}`
                );

                setUsernameMessage(response.data.message);
            } catch (error) {
                const axiosError = error as AxiosError<ApiResponse>;

                setUsernameMessage(
                    axiosError.response?.data.message ??
                    'Unable to check username.'
                );
            } finally {
                setIsCheckingUsername(false);
            }
        };

        checkUsername();
    }, [debouncedUsername]);

    const onSubmit = async (data: SignUpData) => {
        setIsSubmitting(true);

        try {
            const response = await axios.post<ApiResponse>(
                '/api/sign-up',
                data
            );

            toast.success(response.data.message);

            router.replace(`/verify/${data.username}`);
        } catch (error) {
            const axiosError = error as AxiosError<ApiResponse>;

            toast.error(
                axiosError.response?.data.message ??
                'Signup failed.'
            );
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="flex min-h-screen items-center justify-center px-4">

            <div className="w-full max-w-md rounded-2xl border border-white/10 bg-black/40 p-8 backdrop-blur-md">

                <h1 className="mb-2 text-center text-4xl font-bold">
                    Join Dev Events
                </h1>

                <p className="mb-8 text-center text-gray-400">
                    Create your account to start booking events.
                </p>

                <form
                    onSubmit={handleSubmit(onSubmit)}
                    className="space-y-6"
                >

                    {/* Username */}
                    <div>
                        <label
                            className={`mb-2 block font-medium ${
                                errors.username
                                    ? "text-red-500"
                                    : usernameMessage.toLowerCase().includes("available")
                                        ? "text-green-500"
                                        : ""
                            }`}
                        >
                            Username
                        </label>

                        <Input
                            placeholder="Enter username"
                            {...register("username")}
                            className={`transition-all ${
                                errors.username
                                    ? "border-red-500 placeholder:text-red-400 focus-visible:ring-red-500"
                                    : usernameMessage.toLowerCase().includes("available")
                                        ? "border-green-500 placeholder:text-green-400 focus-visible:ring-green-500"
                                        : ""
                            }`}
                        />

                        {isCheckingUsername && (
                            <p className="mt-2 text-sm text-gray-400">
                                Checking username...
                            </p>
                        )}

                        {errors.username && (
                            <p className="mt-2 text-sm text-red-500">
                                {errors.username.message}
                            </p>
                        )}

                        {!errors.username &&
                            usernameMessage &&
                            !isCheckingUsername && (
                                <p
                                    className={`mt-2 text-sm ${
                                        usernameMessage
                                            .toLowerCase()
                                            .includes("available")
                                            ? "text-green-500"
                                            : "text-red-500"
                                    }`}
                                >
                                    {usernameMessage}
                                </p>
                            )}
                    </div>


                    {/* Email */}
                    <div>
                        <label
                            className={`mb-2 block font-medium ${
                                errors.email
                                    ? "text-red-500"
                                    : email
                                        ? "text-green-500"
                                        : ""
                            }`}
                        >
                            Email
                        </label>

                        <Input
                            type="email"
                            placeholder="Enter your email"
                            {...register("email")}
                            className={`transition-all ${
                                errors.email
                                    ? "border-red-500 placeholder:text-red-400 focus-visible:ring-red-500"
                                    : email
                                        ? "border-green-500 placeholder:text-green-400 focus-visible:ring-green-500"
                                        : ""
                            }`}
                        />

                        {errors.email && (
                            <p className="mt-2 text-sm text-red-500">
                                {errors.email.message}
                            </p>
                        )}

                        {!errors.email && email && (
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
                                    ? "text-red-500"
                                    : password
                                        ? "text-green-500"
                                        : ""
                            }`}
                        >
                            Password
                        </label>

                        <Input
                            type="password"
                            placeholder="Create your password"
                            {...register("password")}
                            className={`transition-all ${
                                errors.password
                                    ? "border-red-500 placeholder:text-red-400 focus-visible:ring-red-500"
                                    : password
                                        ? "border-green-500 placeholder:text-green-400 focus-visible:ring-green-500"
                                        : ""
                            }`}
                        />

                        {errors.password && (
                            <p className="mt-2 text-sm text-red-500">
                                {errors.password.message}
                            </p>
                        )}

                        {!errors.password && password && (
                            <p className="mt-2 text-sm text-green-500">
                                ✓ Password looks good
                            </p>
                        )}
                    </div>


                    <Button
                        type="submit"
                        disabled={isSubmitting || isCheckingUsername}
                        className="w-full"
                    >
                        {isSubmitting ? (
                            <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin"/>
                                Creating Account...
                            </>
                        ) : (
                            "Sign Up"
                        )}
                    </Button>

                </form>


                <div className="mt-6 text-center text-sm text-gray-400">
                    Already have an account?{" "}
                    <Link
                        href="/sign-in"
                        className="font-semibold text-cyan-400 hover:underline"
                    >
                        Sign In
                    </Link>
                </div>

            </div>

        </div>
    );
}
