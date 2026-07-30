import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

// ---------------------------------------------------------------------------
// 1. Upstash Redis Rate Limiter (Production / Distributed Serverless)
// ---------------------------------------------------------------------------

const UPSTASH_URL = process.env.UPSTASH_REDIS_REST_URL;
const UPSTASH_TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN;

const isUpstashConfigured = Boolean(UPSTASH_URL && UPSTASH_TOKEN);

let redisRateLimiter: Ratelimit | null = null;

if (isUpstashConfigured) {
    const redis = new Redis({
        url: UPSTASH_URL!,
        token: UPSTASH_TOKEN!,
    });

    // Global limiter: Allows 10 requests per 10 seconds sliding window
    redisRateLimiter = new Ratelimit({
        redis,
        limiter: Ratelimit.slidingWindow(10, "10 s"),
        analytics: true,
        prefix: "@devevent/ratelimit",
    });
}

// ---------------------------------------------------------------------------
// 2. In-Memory LRU Cache Fallback (Development / Zero-Config fallback)
// ---------------------------------------------------------------------------

interface LRURateLimitRecord {
    count: number;
    resetTime: number;
}

const inMemoryCache = new Map<string, LRURateLimitRecord>();

/**
 * In-memory sliding window rate limiter fallback.
 */
function memoryRateLimit(
    identifier: string,
    limit: number = 10,
    windowMs: number = 10000
): { success: boolean; limit: number; remaining: number; reset: number } {
    const now = Date.now();
    const record = inMemoryCache.get(identifier);

    // Periodic cleanup of expired keys to prevent memory leaks
    if (inMemoryCache.size > 5000) {
        for (const [key, val] of inMemoryCache.entries()) {
            if (val.resetTime < now) inMemoryCache.delete(key);
        }
    }

    if (!record || record.resetTime < now) {
        const newRecord = { count: 1, resetTime: now + windowMs };
        inMemoryCache.set(identifier, newRecord);
        return {
            success: true,
            limit,
            remaining: limit - 1,
            reset: newRecord.resetTime,
        };
    }

    if (record.count >= limit) {
        return {
            success: false,
            limit,
            remaining: 0,
            reset: record.resetTime,
        };
    }

    record.count += 1;
    return {
        success: true,
        limit,
        remaining: limit - record.count,
        reset: record.resetTime,
    };
}

// ---------------------------------------------------------------------------
// 3. Unified Rate Limit Helper Function
// ---------------------------------------------------------------------------

export interface RateLimitCheckResult {
    success: boolean;
    limit: number;
    remaining: number;
    reset: number;
}

/**
 * Checks rate limits for a given identifier (IP address, user ID, or endpoint).
 *
 * @param identifier - Unique identifier (e.g. client IP or User ID)
 * @param limit - Maximum requests allowed (Default: 10)
 * @param windowMs - Time window in milliseconds (Default: 10000ms = 10s)
 */
export async function rateLimit(
    identifier: string,
    limit: number = 10,
    windowMs: number = 10000
): Promise<RateLimitCheckResult> {
    // Use Upstash Redis if configured
    if (redisRateLimiter && isUpstashConfigured) {
        try {
            const res = await redisRateLimiter.limit(identifier);
            return {
                success: res.success,
                limit: res.limit,
                remaining: res.remaining,
                reset: res.reset,
            };
        } catch (err) {
            console.error("Redis Rate Limit error, falling back to in-memory:", err);
        }
    }

    // Fallback to in-memory check
    return memoryRateLimit(identifier, limit, windowMs);
}

/**
 * Utility helper to extract client IP from Next.js request headers.
 */
export function getClientIp(req: Request): string {
    const xForwardedFor = req.headers.get("x-forwarded-for");
    if (xForwardedFor) {
        return xForwardedFor.split(",")[0].trim();
    }

    const xRealIp = req.headers.get("x-real-ip");
    if (xRealIp) {
        return xRealIp.trim();
    }

    return "127.0.0.1";
}