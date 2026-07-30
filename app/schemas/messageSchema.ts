import { z } from "zod";

/**
 * Standard message validation schema (e.g. for comments, feedback, or event inquiries)
 */
export const messageSchema = z.object({
    content: z
        .string({
            required_error: "Message content is required",
        })
        .trim()
        .min(10, {
            message: "Content must be at least 10 characters",
        })
        .max(300, {
            message: "Content must be no longer than 300 characters",
        }),
});

/**
 * Contact/Support form message schema
 */
export const contactMessageSchema = z.object({
    name: z
        .string({
            required_error: "Name is required",
        })
        .trim()
        .min(2, "Name must be at least 2 characters"),
    email: z
        .string({
            required_error: "Email is required",
        })
        .trim()
        .toLowerCase()
        .email({ message: "Please enter a valid email address" }),
    subject: z
        .string()
        .trim()
        .min(5, "Subject must be at least 5 characters")
        .optional(),
    content: z
        .string({
            required_error: "Message content is required",
        })
        .trim()
        .min(10, "Message must be at least 10 characters")
        .max(1000, "Message must not exceed 1000 characters"),
});

/**
 * TypeScript types inferred from the Zod schemas
 */
export type MessageInput = z.infer<typeof messageSchema>;
export type ContactMessageInput = z.infer<typeof contactMessageSchema>;