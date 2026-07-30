import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Merges class names with Tailwind CSS conflict resolution.
 */
export function cn(...inputs: ClassValue[]): string {
    return twMerge(clsx(inputs));
}

/**
 * Formats a date string (e.g. "2026-03-18") or Date object into a localized readable format.
 * Example: "March 18, 2026"
 */
export function formatDate(
    dateValue: string | Date | null | undefined,
    options: Intl.DateTimeFormatOptions = {
        month: "long",
        day: "numeric",
        year: "numeric",
    }
): string {
    if (!dateValue) return "TBD";

    try {
        const date = typeof dateValue === "string" ? new Date(dateValue) : dateValue;

        if (isNaN(date.getTime())) {
            return "Invalid Date";
        }

        return new Intl.DateTimeFormat("en-US", options).format(date);
    } catch (error) {
        console.error("Error formatting date:", error);
        return "TBD";
    }
}

/**
 * Formats a numeric price into USD currency or "Free".
 * Example: 0 -> "Free", 299 -> "$299.00"
 */
export function formatPrice(
    price: number | null | undefined,
    currency: string = "USD"
): string {
    if (price === null || price === undefined) return "Free";
    if (price === 0) return "Free";

    try {
        return new Intl.NumberFormat("en-US", {
            style: "currency",
            currency,
            minimumFractionDigits: 0,
            maximumFractionDigits: 2,
        }).format(price);
    } catch (error) {
        console.error("Error formatting price:", error);
        return `$${price}`;
    }
}

/**
 * Safely converts relative paths to absolute URLs (useful for transactional emails, OG images, and canonical metadata).
 * Example: "/events/react-summit" -> "https://devevent.com/events/react-summit"
 */
export function absoluteUrl(path: string): string {
    const baseUrl =
        process.env.NEXT_PUBLIC_APP_URL ||
        (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "http://localhost:3000");

    const sanitizedPath = path.startsWith("/") ? path : `/${path}`;
    return `${baseUrl}${sanitizedPath}`;
}

/**
 * Truncates text to a specified maximum length with ellipsis for clean UI card displays.
 */
export function truncateText(text: string, maxLength: number = 100): string {
    if (!text) return "";
    if (text.length <= maxLength) return text;
    return `${text.slice(0, maxLength).trim()}...`;
}

/**
 * Normalizes strings for robust case-insensitive searching.
 */
export function sanitizeSearchQuery(query: string): string {
    if (!query) return "";
    return query
        .trim()
        .replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); // Escapes regex special characters
}