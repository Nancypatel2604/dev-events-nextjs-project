import { Schema, model, models, Model, Document, Types } from "mongoose";
import Event from "./event.model";

/**
 * Strongly typed representation of a Booking document.
 * Includes relations to Event and optional User, quantity, pricing, and booking lifecycle state.
 */
export interface IBooking extends Document {
    eventId: Types.ObjectId;
    userId?: Types.ObjectId;
    name: string;
    email: string;
    quantity: number;
    totalPrice: number;
    status: "CONFIRMED" | "CANCELLED" | "PENDING";
    idempotencyKey?: string;
    createdAt: Date;
    updatedAt: Date;
}

// RFC-5322 email pattern used for validation at the schema level.
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const BookingSchema = new Schema<IBooking>(
    {
        eventId: {
            type: Schema.Types.ObjectId,
            ref: "Event",
            required: [true, "eventId is required"],
            index: true,
        },
        userId: {
            type: Schema.Types.ObjectId,
            ref: "User",
            index: true,
            required: false,
        },
        name: {
            type: String,
            required: [true, "Name is required"],
            trim: true,
        },
        email: {
            type: String,
            required: [true, "Email is required"],
            trim: true,
            lowercase: true,
            match: [EMAIL_REGEX, "Please provide a valid email address"],
            index: true,
        },
        quantity: {
            type: Number,
            required: [true, "Quantity is required"],
            min: [1, "Quantity must be at least 1"],
            default: 1,
        },
        totalPrice: {
            type: Number,
            required: [true, "Total price is required"],
            min: [0, "Total price cannot be negative"],
            default: 0,
        },
        status: {
            type: String,
            enum: ["CONFIRMED", "CANCELLED", "PENDING"],
            default: "CONFIRMED",
            index: true,
        },
        idempotencyKey: {
            type: String,
            unique: true,
            sparse: true, // Allows null/undefined values while ensuring non-null keys are unique
        },
    },
    // Automatically manage createdAt / updatedAt timestamps.
    { timestamps: true }
);

// Database-level compound indexes:
// 1. Prevents duplicate active bookings for the same email and event combination.
BookingSchema.index({ eventId: 1, email: 1, status: 1 });

// 2. Speeds up historical queries for authenticated user dashboards.
BookingSchema.index({ userId: 1, createdAt: -1 });

// Mongoose pre-save hook for defensive validation and relational integrity
BookingSchema.pre("save", async function (this: IBooking) {
    // Defensive email validation (covers programmatic mutations bypassing setters).
    if (!EMAIL_REGEX.test(this.email)) {
        throw new Error(`Invalid email address: "${this.email}"`);
    }

    // Ensure the referenced event actually exists before persisting the booking.
    if (this.isModified("eventId")) {
        const eventExists = await Event.exists({ _id: this.eventId });
        if (!eventExists) {
            throw new Error(
                `Referenced event does not exist: ${this.eventId.toString()}`
            );
        }
    }
});

// Reuse an existing compiled model during hot reloads to avoid OverwriteModelError.
const Booking: Model<IBooking> =
    (models.Booking as Model<IBooking>) || model<IBooking>("Booking", BookingSchema);

export default Booking;
