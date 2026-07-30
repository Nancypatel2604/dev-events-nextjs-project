import { Schema, model, models, Model, Document } from "mongoose";

/**
 * Interface representing a Password Reset document in MongoDB.
 */
export interface IPasswordReset extends Document {
    email: string;
    token: string; // Stored as SHA-256 hash or secure random token
    expiresAt: Date;
    used: boolean;
    createdAt: Date;
    updatedAt: Date;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const PasswordResetSchema = new Schema<IPasswordReset>(
    {
        email: {
            type: String,
            required: [true, "Email is required"],
            trim: true,
            lowercase: true,
            match: [EMAIL_REGEX, "Please provide a valid email address"],
        },
        token: {
            type: String,
            required: [true, "Reset token is required"],
            unique: true, // Automatically creates a unique index on token
        },
        expiresAt: {
            type: Date,
            required: [true, "Expiration date is required"],
        },
        used: {
            type: Boolean,
            default: false,
        },
    },
    { timestamps: true }
);

// MongoDB TTL (Time-To-Live) Index:
// Automatically deletes documents from MongoDB when `expiresAt` timestamp is passed.
PasswordResetSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

// Compound index for fast verification during token lookups
PasswordResetSchema.index({ token: 1, used: 1, expiresAt: 1 });

// Index for checking active reset requests per email
PasswordResetSchema.index({ email: 1, used: 1 });

// Defensive email regex validation prior to saving
PasswordResetSchema.pre("save", function (this: IPasswordReset) {
    if (!EMAIL_REGEX.test(this.email)) {
        throw new Error(`Invalid email address: "${this.email}"`);
    }
});

// Avoid OverwriteModelError during Next.js hot module reloading
const PasswordReset: Model<IPasswordReset> =
    (models.PasswordReset as Model<IPasswordReset>) ||
    model<IPasswordReset>("PasswordReset", PasswordResetSchema);

export default PasswordReset;