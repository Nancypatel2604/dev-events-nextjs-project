import { z } from "zod";

export const forgotPasswordSchema = z.object({
    email: z
        .string()
        .trim()
        .toLowerCase()
        .min(1, "Email address is required")
        .email("Please enter a valid email address"),
});

/**
 * TypeScript types inferred from the Zod forgot password schema
 */
export type ForgotPasswordSchema = z.infer<typeof forgotPasswordSchema>;
export type ForgotPasswordInput = ForgotPasswordSchema;