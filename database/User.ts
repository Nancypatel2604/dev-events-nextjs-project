import mongoose, { Schema, Document } from "mongoose";

export interface User extends Document {
    username: string;
    email: string;
    password: string;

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

    createdAt: Date;
    updatedAt: Date;
}

const UserSchema: Schema<User> = new Schema(
    {
        username: {
            type: String,
            required: [true, "Username is required"],
            trim: true,
            unique: true,
            lowercase: true,
        },

        email: {
            type: String,
            required: [true, "Email is required"],
            unique: true,
            lowercase: true,
            trim: true,
            match: [/.+\@.+\..+/, "Please use a valid email address"],
        },

        password: {
            type: String,
            required: [true, "Password is required"],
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
        },

        verifyTokenExpiry: {
            type: Date,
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
    },
    {
        timestamps: true,
    }
);

UserSchema.index({ email: 1 });
UserSchema.index({ username: 1 });
UserSchema.index({ isVerified: 1 });

const UserModel =
    (mongoose.models.User as mongoose.Model<User>) ||
    mongoose.model<User>("User", UserSchema);

export default UserModel;