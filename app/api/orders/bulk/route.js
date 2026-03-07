import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Order from '@/lib/models/Order';
import Settings from '@/lib/models/Settings';
import { sendApprovalEmail } from '@/lib/sendEmail';
import { firePurchaseEvent } from '@/lib/facebookPixel';
import { verifyToken, getTokenFromCookies } from '@/lib/auth';
import { cookies } from 'next/headers';

export async function POST(request) {
    try {
        const cookieStore = cookies();
        if (!verifyToken(getTokenFromCookies(cookieStore))) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }
        await dbConnect();
        const { action, ids } = await request.json();

        if (!action || !ids?.length) {
            return NextResponse.json({ error: 'Invalid payload' }, { status: 400 });
        }

        const results = { success: 0, failed: 0 };

        if (action === 'delete') {
            await Order.deleteMany({ _id: { $in: ids } });
            results.success = ids.length;
        } else if (action === 'approve') {
            const productLinkSetting = await Settings.findOne({ key: 'productLink' });
            const [pixelIdS, tokenS, testS] = await Promise.all([
                Settings.findOne({ key: 'pixelId' }),
                Settings.findOne({ key: 'pixelAccessToken' }),
                Settings.findOne({ key: 'pixelTestEventCode' }),
            ]);

            for (const id of ids) {
                try {
                    const order = await Order.findById(id);
                    if (!order) continue;
                    order.status = 'approved';
                    order.approvedAt = new Date();
                    await order.save();
                    if (!order.emailSent) {
                        const r = await sendApprovalEmail({ order, productLink: productLinkSetting?.value });
                        if (r.success) { order.emailSent = true; await order.save(); }
                    }
                    if (!order.pixelEventFired) {
                        await firePurchaseEvent({ order, pixelId: pixelIdS?.value, accessToken: tokenS?.value, testEventCode: testS?.value });
                        order.pixelEventFired = true;
                        await order.save();
                    }
                    results.success++;
                } catch { results.failed++; }
            }
        } else if (action === 'reject') {
            await Order.updateMany({ _id: { $in: ids } }, { status: 'rejected' });
            results.success = ids.length;
        }

        return NextResponse.json({ ...results });
    } catch (err) {
        return NextResponse.json({ error: 'Server error' }, { status: 500 });
    }
}
