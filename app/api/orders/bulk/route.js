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
            // ONE batch query for all settings needed
            const settingsArr = await Settings.find({
                key: { $in: ['productLink', 'pixelId', 'pixelAccessToken', 'pixelTestEventCode'] }
            }).lean();
            const sm = {};
            settingsArr.forEach(s => { sm[s.key] = s.value; });

            const approvePromises = ids.map(async (id) => {
                try {
                    const order = await Order.findById(id);
                    if (!order) throw new Error('Not found');
                    order.status = 'approved';
                    order.approvedAt = new Date();
                    await order.save();
                    
                    if (!order.emailSent) {
                        const r = await sendApprovalEmail({ order, productLink: sm['productLink'] });
                        if (r.success) { order.emailSent = true; await order.save(); }
                    }
                    
                    if (!order.pixelEventFired) {
                        await firePurchaseEvent({ order, pixelId: sm['pixelId'], accessToken: sm['pixelAccessToken'], testEventCode: sm['pixelTestEventCode'] });
                        order.pixelEventFired = true;
                        await order.save();
                    }
                    return true;
                } catch (e) {
                    throw e;
                }
            });

            const outcome = await Promise.allSettled(approvePromises);
            outcome.forEach(res => {
                if (res.status === 'fulfilled') results.success++;
                else results.failed++;
            });
        } else if (action === 'reject') {
            await Order.updateMany({ _id: { $in: ids } }, { status: 'rejected' });
            results.success = ids.length;
        }

        return NextResponse.json({ ...results });
    } catch (err) {
        return NextResponse.json({ error: 'Server error' }, { status: 500 });
    }
}
