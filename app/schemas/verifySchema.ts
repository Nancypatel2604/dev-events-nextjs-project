import { z } from "zod";

export const verifySchema = z.object({
    email: z.string().trim().email("Please enter a valid email address"),
    code: z.string().trim().length(6, "Verification code must be 6 digits"),
});

export type VerifySchemaInput = z.infer<typeof verifySchema>;