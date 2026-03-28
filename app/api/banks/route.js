import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import BankAccount from '@/lib/models/BankAccount';
import { verifyToken, getTokenFromCookies } from '@/lib/auth';
import { cookies } from 'next/headers';

// Public endpoint: only active banks (for checkout page)
// Cache for 5 minutes — bank data rarely changes
export const revalidate = 300;

export async function GET() {
    try {
        await dbConnect();
        const banks = await BankAccount.find({ isActive: true }).sort({ createdAt: -1 }).lean();
        const res = NextResponse.json({ banks });
        res.headers.set('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=600');
        return res;
    } catch (err) {
        console.error('[banks GET]', err);
        return NextResponse.json({ error: 'Server error' }, { status: 500 });
    }
}

// Admin: add a new bank account
export async function POST(request) {
    try {
        const cookieStore = await cookies();
        if (!verifyToken(getTokenFromCookies(cookieStore))) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }
        await dbConnect();
        const body = await request.json();
        // Validation
        if (!body.bankName || !body.accountNumber || !body.accountHolder) {
            return NextResponse.json({ error: 'Semua field wajib diisi' }, { status: 400 });
        }
        const bank = await BankAccount.create({
            bankName: body.bankName.trim(),
            accountNumber: body.accountNumber.trim(),
            accountHolder: body.accountHolder.trim(),
            logoEmoji: body.logoEmoji || '🏦',
            isActive: true,
        });
        return NextResponse.json({ bank });
    } catch (err) {
        console.error('[banks POST]', err);
        return NextResponse.json({ error: 'Server error', detail: err.message }, { status: 500 });
    }
}
