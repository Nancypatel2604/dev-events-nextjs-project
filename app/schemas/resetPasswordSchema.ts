import { z } from "zod";

/**
 * Password field validation rules
 */
export const passwordRules = z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(100, "Password is too long")
    .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
    .regex(/\d/, "Password must contain at least one number")
    .regex(/[@$!%*?&]/, "Password must contain at least one special character (@$!%*?&)");

/**
 * Form Schema for Reset Password UI Page (excludes token, handles client form validation)
 */
export const resetPasswordSchema = z
    .object({
        password: passwordRules,
        confirmPassword: z
            .string()
            .min(1, "Please confirm your password"),
    })
    .refine((data) => data.password === data.confirmPassword, {
        message: "Passwords do not match",
        path: ["confirmPassword"],
    });

/**
 * Full API Schema (includes token + new password)
 */
export const resetPasswordApiSchema = z.object({
    token: z.string().trim().min(1, "Reset token is required"),
    newPassword: passwordRules,
});

/**
 * Forgot Password Schema (for requesting the reset link)
 */
export const forgotPasswordSchema = z.object({
    email: z
        .string()
        .trim()
        .toLowerCase()
        .min(1, "Email is required")
        .email("Please enter a valid email address"),
});

/**
 * TypeScript types inferred from the Zod schemas
 */
export type ResetPasswordSchema = z.infer<typeof resetPasswordSchema>;
export type ResetPasswordInput = z.infer<typeof resetPasswordApiSchema>;
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;