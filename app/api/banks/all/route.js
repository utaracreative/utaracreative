import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import BankAccount from '@/lib/models/BankAccount';
import { verifyToken, getTokenFromCookies } from '@/lib/auth';
import { cookies } from 'next/headers';

export const dynamic = 'force-dynamic';

// Admin endpoint: returns ALL banks (including inactive)
export async function GET() {
    try {
        const cookieStore = await cookies();
        if (!verifyToken(getTokenFromCookies(cookieStore))) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }
        await dbConnect();
        const banks = await BankAccount.find().sort({ createdAt: -1 }).lean();
        return NextResponse.json({ banks });
    } catch (err) {
        console.error('[banks/all GET]', err);
        return NextResponse.json({ error: 'Server error', detail: err.message }, { status: 500 });
    }
}
