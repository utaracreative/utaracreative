import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import BankAccount from '@/lib/models/BankAccount';
import { verifyToken, getTokenFromCookies } from '@/lib/auth';
import { cookies } from 'next/headers';

// Admin: update a bank (activate/deactivate / edit)
export async function PUT(request, { params }) {
    try {
        const cookieStore = await cookies();
        if (!verifyToken(getTokenFromCookies(cookieStore))) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }
        await dbConnect();
        const body = await request.json();
        const bank = await BankAccount.findByIdAndUpdate(
            params.id,
            { $set: body },
            { new: true }
        );
        if (!bank) return NextResponse.json({ error: 'Bank tidak ditemukan' }, { status: 404 });
        return NextResponse.json({ bank });
    } catch (err) {
        console.error('[banks/[id] PUT]', err);
        return NextResponse.json({ error: 'Server error', detail: err.message }, { status: 500 });
    }
}

// Admin: delete a bank
export async function DELETE(request, { params }) {
    try {
        const cookieStore = await cookies();
        if (!verifyToken(getTokenFromCookies(cookieStore))) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }
        await dbConnect();
        const result = await BankAccount.findByIdAndDelete(params.id);
        if (!result) return NextResponse.json({ error: 'Bank tidak ditemukan' }, { status: 404 });
        return NextResponse.json({ success: true });
    } catch (err) {
        console.error('[banks/[id] DELETE]', err);
        return NextResponse.json({ error: 'Server error', detail: err.message }, { status: 500 });
    }
}
