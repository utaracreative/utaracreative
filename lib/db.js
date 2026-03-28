import mongoose from 'mongoose';

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
    throw new Error('Please define the MONGODB_URI environment variable');
}

let cached = global.mongoose;

if (!cached) {
    cached = global.mongoose = { conn: null, promise: null };
}

async function dbConnect() {
    if (cached.conn) return cached.conn;

    if (!cached.promise) {
        cached.promise = mongoose.connect(MONGODB_URI, {
            bufferCommands: false,
            maxPoolSize: 10,        // Allow up to 10 concurrent connections in pool
            minPoolSize: 2,         // Keep at least 2 warm connections alive
            serverSelectionTimeoutMS: 5000,  // Fail fast if DB unreachable
            socketTimeoutMS: 30000,          // Don't hang on slow queries
            connectTimeoutMS: 10000,         // Max time to establish initial connection
        }).then((mongoose) => mongoose);
    }

    cached.conn = await cached.promise;
    return cached.conn;
}

export default dbConnect;
