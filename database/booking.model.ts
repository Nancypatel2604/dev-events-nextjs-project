import { Schema, model, models, Model, Document, Types } from "mongoose";
import Event from "./event.model";

/**
 * Strongly typed representation of a Booking document.
 * `eventId` is stored as an ObjectId reference to the Event collection.
 */
export interface IBooking extends Document {
    eventId: Types.ObjectId;
    name: string;
    email: string;
    createdAt: Date;
    updatedAt: Date;
}

// Basic RFC-5322-ish email pattern used for validation at the schema level.
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const BookingSchema = new Schema<IBooking>(
    {
        eventId: {
            type: Schema.Types.ObjectId,
            ref: "Event",
            required: [true, "eventId is required"],
            // Index eventId so bookings for a given event resolve quickly.
            index: true,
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
            // Reject malformed emails before they ever reach the pre-save hook.
            match: [EMAIL_REGEX, "Please provide a valid email address"],
        },
    },
    // Automatically manage createdAt / updatedAt timestamps.
    { timestamps: true }
);

// A user (identified by email) may book a given event only once.
// This compound unique index enforces that rule at the database level,
// complementing the application-level duplicate check in the API route.
BookingSchema.index({ eventId: 1, email: 1 }, { unique: true });

// Mongoose 9 pre-save hooks receive no `next` callback: throw to abort,
// resolve to continue (async hooks are awaited automatically).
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
