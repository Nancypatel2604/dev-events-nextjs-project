import { z } from "zod";

/**
 * Standard 6-digit OTP code validation schema
 */
export const otpSchema = z.object({
    otp: z
        .string()
        .trim()
        .min(1, "OTP code is required")
        .transform((val) => val.replace(/[\s\-\(\)]/g, "")) // Strips pasted spaces or hyphens
        .refine((val) => /^\d{6}$/.test(val), {
            message: "OTP must be a valid 6-digit numeric code",
        }),
});

/**
 * Combined Schema for verifying OTP alongside Email
 */
export const verifyOtpSchema = z.object({
    email: z
        .string()
        .trim()
        .toLowerCase()
        .min(1, "Email address is required")
        .email("Invalid email address"),
    otp: z
        .string()
        .trim()
        .min(1, "OTP code is required")
        .transform((val) => val.replace(/[\s\-\(\)]/g, ""))
        .refine((val) => /^\d{6}$/.test(val), {
            message: "OTP must be a valid 6-digit numeric code",
        }),
});

/**
 * Schema for requesting a new OTP resend
 */
export const resendOtpSchema = z.object({
    email: z
        .string()
        .trim()
        .toLowerCase()
        .min(1, "Email is required")
        .email("Please provide a valid email address"),
});

/**
 * TypeScript types inferred from the Zod schemas
 */
export type OtpInput = z.infer<typeof otpSchema>;
export type VerifyOtpInput = z.infer<typeof verifyOtpSchema>;
export type ResendOtpInput = z.infer<typeof resendOtpSchema>;