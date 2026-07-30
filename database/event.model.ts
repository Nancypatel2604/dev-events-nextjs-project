import { Schema, model, models, Model, Document } from "mongoose";

/**
 * Strongly typed representation of an Event document.
 * Extends Mongoose's Document so instance helpers/typings are available.
 */
export interface IEvent extends Document {
    title: string;
    slug: string;
    description: string;
    overview: string;
    image: string;
    venue: string;
    location: string;
    date: string;
    time: string;
    mode: string;
    audience: string;
    agenda: string[];
    organizer: string;
    tags: string[];
    totalSeats: number;
    bookedSeats: number;
    price: number;
    isPublished: boolean;
    createdAt: Date;
    updatedAt: Date;
}

/**
 * Converts an arbitrary title into a URL-friendly slug:
 * lowercases, strips accents/symbols and collapses whitespace into hyphens.
 */
function slugify(value: string): string {
    return value
        .toString()
        .normalize("NFKD") // split accented characters into base + diacritic
        .replace(/[\u0300-\u036f]/g, "") // remove diacritics
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9\s-]/g, "") // drop anything that is not alphanumeric/space/hyphen
        .replace(/\s+/g, "-") // spaces -> hyphens
        .replace(/-+/g, "-"); // collapse consecutive hyphens
}

/**
 * Normalizes a time string (e.g. "9:00 AM", "21:5") into a 24-hour "HH:mm"
 * format. Returns null when the value cannot be parsed.
 */
function normalizeTime(value: string): string | null {
    const match = value
        .trim()
        .match(/^(\d{1,2}):(\d{2})\s*(am|pm)?$/i);
    if (!match) return null;

    let hours = parseInt(match[1], 10);
    const minutes = parseInt(match[2], 10);
    const meridiem = match[3]?.toLowerCase();

    if (minutes > 59) return null;

    if (meridiem) {
        if (hours < 1 || hours > 12) return null;
        if (meridiem === "pm" && hours !== 12) hours += 12;
        if (meridiem === "am" && hours === 12) hours = 0;
    } else if (hours > 23) {
        return null;
    }

    return `${hours.toString().padStart(2, "0")}:${minutes
        .toString()
        .padStart(2, "0")}`;
}

const EventSchema = new Schema<IEvent>(
    {
        title: { type: String, required: [true, "Title is required"], trim: true },
        // Slug is auto-generated in the pre-save hook and kept unique.
        slug: { type: String, unique: true, index: true },
        description: { type: String, required: [true, "Description is required"], trim: true },
        overview: { type: String, required: [true, "Overview is required"], trim: true },
        image: { type: String, required: [true, "Image is required"], trim: true },
        venue: { type: String, required: [true, "Venue is required"], trim: true },
        location: { type: String, required: [true, "Location is required"], trim: true },
        date: { type: String, required: [true, "Date is required"], trim: true },
        time: { type: String, required: [true, "Time is required"], trim: true },
        mode: { type: String, required: [true, "Mode is required"], trim: true },
        audience: { type: String, required: [true, "Audience is required"], trim: true },
        agenda: {
            type: [String],
            required: [true, "Agenda is required"],
            validate: {
                validator: (v: string[]) => Array.isArray(v) && v.length > 0,
                message: "Agenda must contain at least one item",
            },
        },
        organizer: { type: String, required: [true, "Organizer is required"], trim: true },
        tags: {
            type: [String],
            required: [true, "Tags are required"],
            validate: {
                validator: (v: string[]) => Array.isArray(v) && v.length > 0,
                message: "Tags must contain at least one item",
            },
        },
        // Capacity, Pricing, and Publishing controls for Booking Engine
        totalSeats: {
            type: Number,
            required: [true, "Total seats count is required"],
            min: [1, "Total seats must be at least 1"],
        },
        bookedSeats: {
            type: Number,
            default: 0,
            min: [0, "Booked seats cannot be negative"],
        },
        price: {
            type: Number,
            required: [true, "Price is required"],
            min: [0, "Price cannot be negative"],
        },
        isPublished: {
            type: Boolean,
            default: true,
            index: true,
        },
    },
    // Automatically manage createdAt / updatedAt timestamps.
    { timestamps: true }
);

// Compound index to optimize public event listing and lookup queries
EventSchema.index({ slug: 1, isPublished: 1 });

// Mongoose pre-save hook for validation and auto-generation
EventSchema.pre("save", function (this: IEvent) {
    // Regenerate the slug only when the title changes (or on first save).
    if (this.isModified("title")) {
        this.slug = slugify(this.title);
    }

    // Normalize the date to ISO (YYYY-MM-DD) format for consistent storage.
    if (this.isModified("date") && this.date) {
        const parsed = new Date(this.date);
        if (Number.isNaN(parsed.getTime())) {
            throw new Error(`Invalid date value: "${this.date}"`);
        }
        this.date = parsed.toISOString().split("T")[0];
    }

    // Normalize time to a consistent 24-hour HH:mm string when parseable.
    if (this.isModified("time") && this.time) {
        const normalized = normalizeTime(this.time);
        if (!normalized) {
            throw new Error(`Invalid time value: "${this.time}"`);
        }
        this.time = normalized;
    }
});

// Reuse an existing compiled model during hot reloads to avoid OverwriteModelError.
const Event: Model<IEvent> =
    (models.Event as Model<IEvent>) || model<IEvent>("Event", EventSchema);

export default Event;
