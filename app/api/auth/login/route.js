import { NextResponse } from 'next/server';
import { signToken } from '@/lib/auth';
import { cookies } from 'next/headers';

// In-memory rate limiter: max 5 failed attempts per IP per 15 minutes
const loginAttempts = new Map();
const MAX_ATTEMPTS = 5;
const WINDOW_MS = 15 * 60 * 1000; // 15 min

function getRateLimit(ip) {
    const now = Date.now();
    const entry = loginAttempts.get(ip) || { count: 0, resetAt: now + WINDOW_MS };
    if (now > entry.resetAt) {
        // Window expired, reset
        return { count: 0, resetAt: now + WINDOW_MS, blocked: false };
    }
    return { ...entry, blocked: entry.count >= MAX_ATTEMPTS };
}

export async function POST(request) {
    const ip = request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip') || 'unknown';
    const rl = getRateLimit(ip);

    if (rl.blocked) {
        const waitMin = Math.ceil((rl.resetAt - Date.now()) / 60000);
        return NextResponse.json(
            { error: `Terlalu banyak percobaan. Coba lagi dalam ${waitMin} menit.` },
            { status: 429 }
        );
    }

    const { email, password } = await request.json();
    const adminEmail = process.env.ADMIN_EMAIL || 'admin@utaracreative.com';
    const adminPassword = process.env.ADMIN_PASSWORD || 'Admin123!';

    if (email !== adminEmail || password !== adminPassword) {
        // Record failed attempt
        loginAttempts.set(ip, { count: rl.count + 1, resetAt: rl.resetAt });
        const remaining = MAX_ATTEMPTS - (rl.count + 1);
        const msg = remaining > 0
            ? `Email atau password salah. ${remaining} percobaan tersisa.`
            : `Terlalu banyak percobaan. Akun dikunci 15 menit.`;
        return NextResponse.json({ error: msg }, { status: 401 });
    }

    // Success — clear rate limit
    loginAttempts.delete(ip);

    const token = signToken({ email, role: 'admin' });
    const response = NextResponse.json({ success: true });
    response.cookies.set('admin_token', token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 60 * 60 * 24 * 7,
        path: '/',
    });
    return response;
}
