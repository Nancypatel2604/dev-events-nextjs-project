import { z } from "zod";

/**
 * Core Password Validation Rules (Reusable across Auth Schemas)
 */
export const passwordRules = z
    .string()
    .min(8, "Password must be at least 8 characters long")
    .max(100, "Password cannot exceed 100 characters")
    .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
    .regex(/[a-z]/, "Password must contain at least one lowercase letter")
    .regex(/\d/, "Password must contain at least one number")
    .regex(/[@$!%*?&#^()_+\-=\[\]{};':"\\|,.<>\/?]/, "Password must contain at least one special character");

/**
 * Schema for updating/changing password from profile settings
 */
export const changePasswordSchema = z
    .object({
        currentPassword: z
            .string()
            .min(1, "Current password is required"),
        newPassword: passwordRules,
        confirmNewPassword: z
            .string()
            .min(1, "Please confirm your new password"),
    })
    .refine((data) => data.newPassword === data.confirmNewPassword, {
        message: "New passwords do not match",
        path: ["confirmNewPassword"],
    })
    .refine((data) => data.currentPassword !== data.newPassword, {
        message: "New password must be different from your current password",
        path: ["newPassword"],
    });

/**
 * Helper utility to compute password strength score (0-4) for UI meters
 */
export function getPasswordStrength(password: string): {
    score: number;
    label: "Weak" | "Fair" | "Good" | "Strong";
} {
    let score = 0;
    if (!password) return { score: 0, label: "Weak" };

    if (password.length >= 8) score++;
    if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score++;
    if (/\d/.test(password)) score++;
    if (/[@$!%*?&#^()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) score++;

    const labels: Record<number, "Weak" | "Fair" | "Good" | "Strong"> = {
        0: "Weak",
        1: "Weak",
        2: "Fair",
        3: "Good",
        4: "Strong",
    };

    return { score, label: labels[score] };
}

/**
 * TypeScript types inferred from the Zod password schemas
 */
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;