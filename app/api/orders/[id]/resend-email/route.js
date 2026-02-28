import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Order from '@/lib/models/Order';
import Settings from '@/lib/models/Settings';
import { sendApprovalEmail } from '@/lib/sendEmail';
import { verifyToken, getTokenFromCookies } from '@/lib/auth';
import { cookies } from 'next/headers';

export async function POST(request, { params }) {
    try {
        const cookieStore = cookies();
        if (!verifyToken(getTokenFromCookies(cookieStore))) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }
        await dbConnect();
        const body = await request.json();
        const order = await Order.findById(params.id);
        if (!order) return NextResponse.json({ error: 'Not found' }, { status: 404 });

        // Optionally override email
        if (body.email) order.email = body.email;

        const productLinkSetting = await Settings.findOne({ key: 'productLink' });
        const result = await sendApprovalEmail({ order, productLink: productLinkSetting?.value });
        if (result.success) {
            order.emailSent = true;
            await order.save();
        }

        return NextResponse.json({ success: result.success, error: result.error });
    } catch (err) {
        return NextResponse.json({ error: 'Server error' }, { status: 500 });
    }
}
