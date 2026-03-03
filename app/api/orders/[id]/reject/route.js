import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Order from '@/lib/models/Order';
import { verifyToken, getTokenFromCookies } from '@/lib/auth';
import { cookies } from 'next/headers';
import { sendRejectionEmail } from '@/lib/sendEmail';

export async function POST(request, { params }) {
    try {
        const cookieStore = cookies();
        if (!verifyToken(getTokenFromCookies(cookieStore))) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }
        await dbConnect();
        const order = await Order.findByIdAndUpdate(
            params.id,
            { status: 'rejected' },
            { new: true }
        );

        // Send rejection notification email (async, don't block)
        if (order) {
            sendRejectionEmail({ order }).catch(err => console.error('[Rejection Email Error]', err));
        }

        return NextResponse.json({ success: true, order });
    } catch (err) {
        return NextResponse.json({ error: 'Server error' }, { status: 500 });
    }
}
