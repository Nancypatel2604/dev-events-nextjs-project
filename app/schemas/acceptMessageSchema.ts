import { z } from "zod";

export const acceptMessageSchema = z.object({
    acceptMessages: z.boolean({
        message: "Accept messages setting is required and must be a boolean",
    }),
});

/**
 * Coerced variant for raw HTML forms or query strings where booleans arrive as strings
 */
export const acceptMessageCoercedSchema = z.object({
    acceptMessages: z.preprocess((val) => {
        if (typeof val === "string") return val.toLowerCase() === "true";
        return val;
    }, z.boolean()),
});

/**
 * TypeScript types inferred from the Zod schema
 */
export type AcceptMessageSchema = z.infer<typeof acceptMessageSchema>;
export type AcceptMessageInput = AcceptMessageSchema;