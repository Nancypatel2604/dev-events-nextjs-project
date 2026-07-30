import mongoose, { Mongoose } from "mongoose";

/**
 * Shape of the object cached on the Node.js global scope to survive hot reloads.
 */
interface MongooseCache {
    conn: Mongoose | null;
    promise: Promise<Mongoose> | null;
}

declare global {
    // eslint-disable-next-line no-var
    var mongooseCache: MongooseCache | undefined;
}

// Global cache instantiation across Next.js app lifecycles
const cached: MongooseCache =
    global.mongooseCache ?? (global.mongooseCache = { conn: null, promise: null });

/**
 * Connects to MongoDB with connection reuse and pool management.
 */
async function connectToDatabase(): Promise<Mongoose> {
    const MONGODB_URI = process.env.MONGODB_URI;

    if (!MONGODB_URI) {
        throw new Error(
            "FATAL: Please define the MONGODB_URI environment variable inside .env.local"
        );
    }

    // 1. Reuse connection if active and fully connected (readyState === 1)
    if (cached.conn && mongoose.connection.readyState === 1) {
        return cached.conn;
    }

    // 2. Clear stale cache if connection was disconnected or lost
    if (cached.conn && mongoose.connection.readyState !== 1) {
        cached.conn = null;
        cached.promise = null;
    }

    // 3. Initiate new connection if no promise exists
    if (!cached.promise) {
        const opts = {
            bufferCommands: false, // Fail fast if driver is disconnected
            maxPoolSize: 10, // Maintain up to 10 socket connections per lambda/container
            serverSelectionTimeoutMS: 5000, // Keep trying to send operations for 5 seconds
            socketTimeoutMS: 45000, // Close sockets after 45 seconds of inactivity
        };

        cached.promise = mongoose
            .connect(MONGODB_URI, opts)
            .then((mongooseInstance) => {
                console.log("MongoDB connection established successfully");
                return mongooseInstance;
            })
            .catch((error) => {
                console.error("MongoDB connection failed:", error);
                cached.promise = null; // Clear failed promise so retries can occur
                throw error;
            });
    }

    try {
        cached.conn = await cached.promise;
    } catch (error) {
        cached.promise = null;
        throw error;
    }

    return cached.conn;
}

export default connectToDatabase;
