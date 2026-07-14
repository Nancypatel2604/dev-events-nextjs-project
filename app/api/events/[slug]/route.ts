import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Event, { IEvent } from "@/database/event.model";

/**
 * GET /api/events/[slug]
 *
 * Returns the details of a single event matching the provided `slug`.
 * Handles missing/invalid slugs, "not found" cases and unexpected errors
 * with appropriate HTTP status codes.
 */
export async function GET(
    _req: NextRequest,
    ctx: RouteContext<"/api/events/[slug]">
) {
    try {
        // `params` is asynchronous in Next.js 16 and must be awaited.
        const { slug } = await ctx.params;

        // Validate the slug: it must be present and a non-empty string.
        if (typeof slug !== "string" || slug.trim().length === 0) {
            return NextResponse.json(
                { message: "A valid 'slug' parameter is required" },
                { status: 400 }
            );
        }

        await connectDB();

        // Look up the event by its unique slug (normalized to lower case).
        const event = await Event.findOne({
            slug: slug.trim().toLowerCase(),
        }).lean<IEvent | null>();

        // No document matched the given slug.
        if (!event) {
            return NextResponse.json(
                { message: `No event found for slug '${slug}'` },
                { status: 404 }
            );
        }

        return NextResponse.json(
            { message: "Event fetched successfully", event },
            { status: 200 }
        );
    } catch (error) {
        // Log for observability and return a generic 500 to the client.
        console.error("Failed to fetch event by slug:", error);
        return NextResponse.json(
            {
                message: "Failed to fetch event",
                error: error instanceof Error ? error.message : "Unknown error",
            },
            { status: 500 }
        );
    }
}
