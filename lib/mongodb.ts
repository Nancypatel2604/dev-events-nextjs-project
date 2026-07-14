import mongoose, { Mongoose } from "mongoose";

// The MongoDB connection string is read from the environment so that
// credentials are never hard-coded into the source.
const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
    throw new Error(
        "Please define the MONGODB_URI environment variable inside .env.local"
    );
}

/**
 * Shape of the object we keep on the Node.js global scope.
 * `conn` holds the active connection once it has been established,
 * while `promise` holds the in-flight connection promise so that
 * concurrent callers reuse the same connection attempt.
 */
interface MongooseCache {
    conn: Mongoose | null;
    promise: Promise<Mongoose> | null;
}

/**
 * In development, Next.js clears the module cache on every hot reload.
 * Without caching, this would open a brand-new database connection on
 * each reload and quickly exhaust the connection pool. To avoid that,
 * we store the cache on the global object, which survives hot reloads.
 */
declare global {
    // eslint-disable-next-line no-var
    var mongooseCache: MongooseCache | undefined;
}

const cached: MongooseCache =
    global.mongooseCache ?? (global.mongooseCache = { conn: null, promise: null });

/**
 * Connects to MongoDB using Mongoose and returns the connection.
 *
 * The connection (and its promise) is cached, so repeated calls return
 * the already-established connection instead of creating a new one.
 */
async function connectToDatabase(): Promise<Mongoose> {
    // Reuse an existing connection if we already have one.
    if (cached.conn) {
        return cached.conn;
    }

    // If a connection attempt is already underway, reuse its promise.
    if (!cached.promise) {
        const options = {
            // Fail fast instead of buffering commands when disconnected.
            bufferCommands: false,
        };

        cached.promise = mongoose
            .connect(MONGODB_URI as string, options)
            .then((mongooseInstance) => mongooseInstance);
    }

    try {
        cached.conn = await cached.promise;
    } catch (error) {
        // Reset the promise so the next call can retry the connection.
        cached.promise = null;
        throw error;
    }

    return cached.conn;
}

export default connectToDatabase;
