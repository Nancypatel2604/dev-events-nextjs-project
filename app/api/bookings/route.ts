// app/api/bookings/route.ts
import { NextRequest, NextResponse } from "next/server";
import { isValidObjectId } from "mongoose";
import { getServerSession } from "next-auth/next";

import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import connectDB from "@/database/mongoose";
import Booking from "@/database/booking.model";
import Event from "@/database/event.model";
import { sendBookingConfirmationEmail } from "@/lib/mail";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(req: NextRequest) {
    try {
        // 1. Enforce Authentication Check
        const session = await getServerSession(authOptions);

        if (!session || !session.user) {
            return NextResponse.json(
                {
                    success: false,
                    message: "You must be signed in to book an event.",
                },
                { status: 401 }
            );
        }

        // Extract logged-in user ID (if available from NextAuth token/session)
        const userId = (session.user as { _id?: string; id?: string })?._id ||
            (session.user as { _id?: string; id?: string })?.id;

        // 2. Parse Request Body
        let body: unknown;
        try {
            body = await req.json();
        } catch {
            return NextResponse.json(
                { success: false, message: "Invalid JSON body" },
                { status: 400 }
            );
        }

        const { eventId, name, email } = (body ?? {}) as {
            eventId?: unknown;
            name?: unknown;
            email?: unknown;
        };

        // 3. Validate Payload Inputs
        if (typeof eventId !== "string" || !isValidObjectId(eventId)) {
            return NextResponse.json(
                { success: false, message: "A valid 'eventId' is required" },
                { status: 400 }
            );
        }
        if (typeof name !== "string" || name.trim().length === 0) {
            return NextResponse.json(
                { success: false, message: "Name is required" },
                { status: 400 }
            );
        }
        if (typeof email !== "string" || !EMAIL_REGEX.test(email.trim())) {
            return NextResponse.json(
                { success: false, message: "A valid 'email' address is required" },
                { status: 400 }
            );
        }

        const normalizedEmail = email.trim().toLowerCase();
        const trimmedName = name.trim();

        await connectDB();

        // 4. Verify Event Existence
        const eventDoc = await Event.findById(eventId);

        if (!eventDoc) {
            return NextResponse.json(
                { success: false, message: "Event not found" },
                { status: 404 }
            );
        }

        // 5. DATE CHECK: Verify if the event has already completed
        if (eventDoc.date) {
            const eventCutoff = new Date(eventDoc.date);
            // Set cutoff time to 23:59:59 so bookings stay open for the whole day of the event
            eventCutoff.setHours(23, 59, 59, 999);

            if (!isNaN(eventCutoff.getTime()) && eventCutoff < new Date()) {
                return NextResponse.json(
                    {
                        success: false,
                        message: "This event has already taken place. Bookings are closed.",
                    },
                    { status: 400 }
                );
            }
        }

        // 6. Verify Seat Availability
        const bookedSeats = eventDoc.bookedSeats ?? 0;
        const totalSeats = eventDoc.totalSeats ?? 100;

        if (bookedSeats >= totalSeats) {
            return NextResponse.json(
                { success: false, message: "This event is fully booked." },
                { status: 400 }
            );
        }

        // 7. Check Duplicate Booking
        const existingBooking = await Booking.findOne({
            eventId,
            email: normalizedEmail,
        }).lean();

        if (existingBooking) {
            return NextResponse.json(
                { success: false, message: "You have already booked this event with this email" },
                { status: 409 }
            );
        }

        // 8. Atomic Increment of Booked Seats
        const updatedEvent = await Event.findOneAndUpdate(
            {
                _id: eventId,
                $or: [
                    { bookedSeats: { $lt: totalSeats } },
                    { bookedSeats: { $exists: false } },
                ],
            },
            { $inc: { bookedSeats: 1 } },
            { returnDocument: "after" }
        );

        if (!updatedEvent) {
            return NextResponse.json(
                { success: false, message: "Event seats sold out during processing" },
                { status: 400 }
            );
        }

        // 9. Create Booking Record (Attaching userId if available)
        const booking = await Booking.create({
            eventId,
            userId: userId || undefined,
            name: trimmedName,
            email: normalizedEmail,
        });

        // 10. Send Confirmation Email (Non-blocking)
        try {
            await sendBookingConfirmationEmail(normalizedEmail, {
                eventTitle: updatedEvent.title,
                quantity: 1,
                totalPrice: updatedEvent.price,
                bookingId: booking._id.toString(),
                date: updatedEvent.date,
                location: updatedEvent.location,
            });
        } catch (mailError) {
            console.error("Failed to send booking confirmation email:", mailError);
        }

        return NextResponse.json(
            {
                success: true,
                message: "Booking created successfully",
                booking,
            },
            { status: 201 }
        );
    } catch (error) {
        if (
            error instanceof Error &&
            "code" in error &&
            (error as { code?: number }).code === 11000
        ) {
            return NextResponse.json(
                { success: false, message: "You have already booked this event with this email" },
                { status: 409 }
            );
        }

        console.error("FAILED TO CREATE BOOKING:", error);

        return NextResponse.json(
            {
                success: false,
                message: "Failed to create booking",
                error: error instanceof Error ? error.message : "Unknown error",
            },
            { status: 500 }
        );
    }
}
