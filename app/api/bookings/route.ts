import { NextRequest, NextResponse } from "next/server";
import { isValidObjectId } from "mongoose";
import connectDB from "@/lib/mongodb";
import Booking from "@/database/booking.model";
// Importing the Event model guarantees its schema is registered with Mongoose
// before we attempt to `.populate("eventId")` below.
import "@/database/event.model";

// Basic RFC-5322-ish email pattern, kept in sync with the Booking schema.
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * POST /api/bookings
 *
 * Creates a new booking for the given `eventId` and `email`.
 * Validates the payload, rejects duplicate bookings for the same
 * event/email pair and returns appropriate HTTP status codes.
 */
export async function POST(req: NextRequest) {
    try {
        let body: unknown;

        try {
            body = await req.json();
        } catch {
            return NextResponse.json(
                { message: "Invalid JSON body" },
                { status: 400 }
            );
        }

        const { eventId, name, email } = (body ?? {}) as {
            eventId?: unknown;
            name?: unknown;
            email?: unknown;
        };

        // Validate the eventId.
        if (typeof eventId !== "string" || !isValidObjectId(eventId)) {
            return NextResponse.json(
                { message: "A valid 'eventId' is required" },
                { status: 400 }
            );
        }
        if (typeof name !== "string" || name.trim().length === 0) {
            return NextResponse.json(
                { message: "Name is required" },
                { status: 400 }
            );
        }
        // Validate the email.
        if (typeof email !== "string" || !EMAIL_REGEX.test(email.trim())) {
            return NextResponse.json(
                { message: "A valid 'email' address is required" },
                { status: 400 }
            );
        }

        const normalizedEmail = email.trim().toLowerCase();

        await connectDB();

        // Application-level duplicate check for a friendly error message.
        const existing = await Booking.findOne({
            eventId,
            name: name.trim(),
            email: normalizedEmail,
        }).lean();

        if (existing) {
            return NextResponse.json(
                { message: "You have already booked this event with this email" },
                { status: 409 }
            );
        }

        const booking = await Booking.create({
            eventId,
            name: name.trim(),
            email: normalizedEmail,
        });

        return NextResponse.json(
            { message: "Booking created successfully", booking },
            { status: 201 }
        );
    } catch (error) {
        // Handle the race condition where the unique index rejects a duplicate
        // that slipped past the findOne check above.
        if (
            error instanceof Error &&
            "code" in error &&
            (error as { code?: number }).code === 11000
        ) {
            return NextResponse.json(
                { message: "You have already booked this event with this email" },
                { status: 409 }
            );
        }

        // Surface schema/validation errors as 400s.
        if (error instanceof Error && error.name === "ValidationError") {
            return NextResponse.json(
                { message: "Validation failed", error: error.message },
                { status: 400 }
            );
        }

        console.error("Failed to create booking:", error);
        return NextResponse.json(
            {
                message: "Failed to create booking",
                error: error instanceof Error ? error.message : "Unknown error",
            },
            { status: 500 }
        );
    }
}

/**
 * GET /api/bookings
 *
 * Returns all bookings, newest first, with their referenced event
 * details populated.
 */
export async function GET() {
    try {
        await connectDB();

        const bookings = await Booking.find()
            .populate("eventId")
            .sort({ createdAt: -1 })
            .lean();

        return NextResponse.json(
            { message: "Bookings fetched successfully", bookings },
            { status: 200 }
        );
    } catch (error) {
        console.error("Failed to fetch bookings:", error);
        return NextResponse.json(
            {
                message: "Failed to fetch bookings",
                error: error instanceof Error ? error.message : "Unknown error",
            },
            { status: 500 }
        );
    }
}
