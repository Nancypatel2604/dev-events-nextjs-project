import { z } from "zod";

export const usernameValidation = z
    .string()
    .trim()
    .min(3, "Username must be at least 3 characters")
    .max(20, "Username must be under 20 characters")
    .regex(
        /^[a-zA-Z0-9_]+$/,
        "Username can only contain letters, numbers, and underscores"
    );

export const usernameSchema = z.object({
    username: usernameValidation,
});

export type UsernameSchemaInput = z.infer<typeof usernameSchema>;