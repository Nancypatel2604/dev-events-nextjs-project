import crypto from "crypto";

/**
 * Generates a cryptographically secure 6-digit numeric OTP.
 * Uses `crypto.randomInt` to prevent predictability and brute-force sequence attacks.
 */
export function generateOTP(): string {
    // Generates a random integer strictly between 100000 and 999999 inclusive
    return crypto.randomInt(100000, 1000000).toString();
}

/**
 * Generates a cryptographically secure random token (e.g. for email links or password reset).
 *
 * @param length - Byte length of the random buffer (default: 32 bytes -> 64 hex chars)
 */
export function generateSecureToken(length: number = 32): string {
    return crypto.randomBytes(length).toString("hex");
}

/**
 * Generates a SHA-256 hash of a string (useful for hashing reset tokens before database storage).
 */
export function hashToken(token: string): string {
    return crypto.createHash("sha256").update(token).digest("hex");
}