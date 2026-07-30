import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/database/mongoose";
import Event, { IEvent } from "@/database/event.model";

type Props = {
    params: Promise<{
        slug: string;
    }>;
};

/**
 * GET /api/events/[slug]
 *
 * Returns the details of a single event matching the provided `slug`.
 */
export async function GET(req: NextRequest, { params }: Props) {
    try {
        const { slug } = await params;

        // Validate the slug
        if (!slug || typeof slug !== "string" || slug.trim().length === 0) {
            return NextResponse.json(
                {
                    success: false,
                    message: "A valid 'slug' parameter is required.",
                },
                { status: 400 }
            );
        }

        await connectDB();

        // Look up the event by its unique slug
        const event = await Event.findOne({
            slug: slug.trim().toLowerCase(),
        }).lean<IEvent | null>();

        if (!event) {
            return NextResponse.json(
                {
                    success: false,
                    message: `No event found for slug '${slug}'.`,
                },
                { status: 404 }
            );
        }

        return NextResponse.json(
            {
                success: true,
                message: "Event fetched successfully.",
                event,
            },
            { status: 200 }
        );
    } catch (error) {
        console.error("GET EVENT BY SLUG ERROR:", error);

        return NextResponse.json(
            {
                success: false,
                message: "Failed to fetch event.",
                error: error instanceof Error ? error.message : "Unknown error",
            },
            { status: 500 }
        );
    }
}
