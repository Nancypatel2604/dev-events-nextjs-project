import { z } from "zod";

export const signInSchema = z.object({
    emailOrUsername: z
        .string()
        .trim()
        .min(1, "Email or username is required"),
    password: z
        .string()
        .min(1, "Password is required"),
});

/**
 * Strict Email-only Sign In Schema (optional fallback if email is required)
 */
export const signInWithEmailSchema = z.object({
    email: z
        .string()
        .trim()
        .toLowerCase()
        .min(1, "Email is required")
        .email("Please enter a valid email address"),
    password: z
        .string()
        .min(1, "Password is required"),
});

/**
 * TypeScript types inferred from the Zod sign in schemas
 */
export type SignInInput = z.infer<typeof signInSchema>;
export type SignInWithEmailInput = z.infer<typeof signInWithEmailSchema>;