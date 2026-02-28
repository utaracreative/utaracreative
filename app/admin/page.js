import { NextResponse } from 'next/server';

// Admin root → redirect to dashboard or login
export async function GET() {
    return NextResponse.redirect(new URL('/admin/login', process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'));
}
