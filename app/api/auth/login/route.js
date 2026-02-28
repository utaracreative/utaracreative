import { NextResponse } from 'next/server';
import { signToken } from '@/lib/auth';
import { cookies } from 'next/headers';

export async function POST(request) {
    const { email, password } = await request.json();

    const adminEmail = process.env.ADMIN_EMAIL || 'admin@utaracreative.com';
    const adminPassword = process.env.ADMIN_PASSWORD || 'Admin123!';

    if (email !== adminEmail || password !== adminPassword) {
        return NextResponse.json({ error: 'Email atau password salah' }, { status: 401 });
    }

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
