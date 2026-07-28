import { z } from "zod";

export const verifySchema = z.object({
    code: z
        .string()
        .trim()
        .regex(/^\d{6}$/, "Verification code must be exactly 6 digits"),
});