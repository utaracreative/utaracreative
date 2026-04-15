import mongoose from 'mongoose';

const MONGODB_URI = process.env.MONGODB_URI;

// Throw dipindah ke dalam dbConnect agar tidak error saat 'next build' 
// mengevaluasi import module tanpa file .env (Docker build step)


let cached = global.mongoose;

if (!cached) {
    cached = global.mongoose = { conn: null, promise: null };
}

async function dbConnect() {
    if (!MONGODB_URI) {
        throw new Error('Please define the MONGODB_URI environment variable');
    }
    if (cached.conn) return cached.conn;

    if (!cached.promise) {
        cached.promise = mongoose.connect(MONGODB_URI, {
            bufferCommands: false,
            family: 4, // Force IPv4 to prevent Node.js 10-second IPv6 DNS timeout bug
            maxPoolSize: 50,
            minPoolSize: 1,
            serverSelectionTimeoutMS: 15000, // 15s — cukup untuk DNS+TLS handshake ke Atlas
            socketTimeoutMS: 30000,
            connectTimeoutMS: 15000,
        }).then((m) => m).catch((err) => {
            // PENTING: reset promise agar request berikutnya bisa retry
            // Tanpa ini, semua request gagal selamanya setelah 1x timeout
            cached.promise = null;
            throw err;
        });
    }

    try {
        cached.conn = await cached.promise;
        
        // Initialize background tasks silently if running on server side
        if (typeof window === 'undefined') {
            import('./cronJobs').then((mod) => {
                mod.initBackgroundCrons();
            }).catch(() => {}); // ignore import errors
        }
    } catch (err) {
        cached.promise = null; // safety net
        throw err;
    }
    return cached.conn;
}

export default dbConnect;
