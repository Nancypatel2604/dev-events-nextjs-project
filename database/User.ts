import mongoose, { Schema, Document, Model } from "mongoose";
import bcrypt from "bcryptjs";

export interface IUser extends Document {
    username: string;
    email: string;
    password?: string;

    isVerified: boolean;
    verifyCode?: string;
    verifyCodeExpiry?: Date;
    lastVerificationEmailSent?: Date;

    verifyToken?: string;
    verifyTokenExpiry?: Date;

    resetPasswordToken?: string;
    resetPasswordExpiry?: Date;

    role: "user" | "admin" | "organizer";

    image?: string;

    lastLogin?: Date;

    // Security: Brute-force account locking
    failedLoginAttempts: number;
    lockUntil?: Date;

    createdAt: Date;
    updatedAt: Date;

    // Virtual property
    isLocked: boolean;

    // Instance methods
    comparePassword(candidatePassword: string): Promise<boolean>;
    incLoginAttempts(): Promise<void>;
    resetLoginAttempts(): Promise<void>;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_LOGIN_ATTEMPTS = 5;
const LOCK_TIME_MS = 60 * 60 * 1000; // 1 hour account lock

const UserSchema: Schema<IUser> = new Schema(
    {
        username: {
            type: String,
            required: [true, "Username is required"],
            trim: true,
            unique: true, // Automatically builds unique index
            lowercase: true,
            minlength: [3, "Username must be at least 3 characters long"],
            maxlength: [30, "Username cannot exceed 30 characters"],
        },

        email: {
            type: String,
            required: [true, "Email is required"],
            unique: true, // Automatically builds unique index
            lowercase: true,
            trim: true,
            match: [EMAIL_REGEX, "Please use a valid email address"],
        },

        password: {
            type: String,
            required: [true, "Password is required"],
            minlength: [8, "Password must be at least 8 characters"],
            select: false, // Security: Never include password in queries by default
        },

        isVerified: {
            type: Boolean,
            default: false,
        },

        verifyCode: {
            type: String,
            default: null,
        },

        verifyCodeExpiry: {
            type: Date,
            default: null,
        },

        lastVerificationEmailSent: {
            type: Date,
            default: null,
        },

        resetPasswordToken: {
            type: String,
            default: null,
        },

        resetPasswordExpiry: {
            type: Date,
            default: null,
        },

        verifyToken: {
            type: String,
            default: null,
        },

        verifyTokenExpiry: {
            type: Date,
            default: null,
        },

        role: {
            type: String,
            enum: ["user", "admin", "organizer"],
            default: "user",
        },

        image: {
            type: String,
            default: "",
        },

        lastLogin: {
            type: Date,
            default: null,
        },

        failedLoginAttempts: {
            type: Number,
            default: 0,
        },

        lockUntil: {
            type: Date,
            default: null,
        },
    },
    {
        timestamps: true,
        toJSON: {
            virtuals: true,
            transform(_doc, ret: Record<string, any>) {
                delete ret.password;
                delete ret.verifyCode;
                delete ret.verifyCodeExpiry;
                delete ret.resetPasswordToken;
                delete ret.resetPasswordExpiry;
                delete ret.verifyToken;
                delete ret.verifyTokenExpiry;
                delete ret.__v;
                return ret;
            },
        },
    }
);

// Explicit index for fast filter queries on verification status
UserSchema.index({ isVerified: 1 });

// Virtual: Check if account is currently locked out
UserSchema.virtual("isLocked").get(function (this: IUser) {
    return !!(this.lockUntil && this.lockUntil.getTime() > Date.now());
});

// Pre-save hook: Hash password securely before saving if modified
UserSchema.pre("save", async function (this: IUser) {
    if (!this.isModified("password") || !this.password) return;

    const salt = await bcrypt.genSalt(12);
    this.password = await bcrypt.hash(this.password, salt);
});

// Instance method: Compare input password against hash
UserSchema.methods.comparePassword = async function (
    candidatePassword: string
): Promise<boolean> {
    if (!this.password) {
        throw new Error(
            "Password field missing on User object. Ensure you used .select('+password') in your query."
        );
    }
    return bcrypt.compare(candidatePassword, this.password);
};

// Instance method: Handle failed login attempts & lockout
UserSchema.methods.incLoginAttempts = async function (this: IUser): Promise<void> {
    // If a previous lock has expired, reset attempts counter
    if (this.lockUntil && this.lockUntil.getTime() < Date.now()) {
        this.failedLoginAttempts = 1;
        this.lockUntil = undefined;
        await this.updateOne({
            $set: { failedLoginAttempts: 1 },
            $unset: { lockUntil: 1 },
        }).exec();
        return;
    }

    const updates: mongoose.UpdateQuery<IUser> = {
        $inc: { failedLoginAttempts: 1 },
    };

    this.failedLoginAttempts += 1;

    // Lock account if max attempts reached and not locked already
    if (this.failedLoginAttempts >= MAX_LOGIN_ATTEMPTS && !this.isLocked) {
        const lockDate = new Date(Date.now() + LOCK_TIME_MS);
        this.lockUntil = lockDate;
        updates.$set = { lockUntil: lockDate };
    }

    await this.updateOne(updates).exec();
};

// Instance method: Reset login attempts upon successful authentication
UserSchema.methods.resetLoginAttempts = async function (this: IUser): Promise<void> {
    this.failedLoginAttempts = 0;
    this.lockUntil = undefined;
    this.lastLogin = new Date();

    await this.updateOne({
        $set: { failedLoginAttempts: 0, lastLogin: this.lastLogin },
        $unset: { lockUntil: 1 },
    }).exec();
};

const UserModel: Model<IUser> =
    (mongoose.models.User as Model<IUser>) ||
    mongoose.model<IUser>("User", UserSchema);

export default UserModel;