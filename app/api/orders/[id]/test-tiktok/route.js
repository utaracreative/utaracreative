import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Order from '@/lib/models/Order';
import Settings from '@/lib/models/Settings';
import { fireTikTokPurchaseEvent } from '@/lib/tiktokPixel';
import { verifyToken, getTokenFromCookies } from '@/lib/auth';
import { cookies } from 'next/headers';

/**
 * POST /api/orders/[id]/test-tiktok
 * Reset tiktokEventFired dan kirim ulang event ke TikTok Events API.
 * Gunakan ini saat testing dengan test_event_code di TikTok Events Manager.
 */
export async function POST(request, { params }) {
    try {
        const cookieStore = cookies();
        if (!verifyToken(getTokenFromCookies(cookieStore))) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        await dbConnect();
        const order = await Order.findById(params.id);
        if (!order) return NextResponse.json({ error: 'Order not found' }, { status: 404 });

        // Reset flag supaya bisa di-fire ulang
        order.tiktokEventFired = false;
        await order.save();

        const settingsArr = await Settings.find({
            key: { $in: ['tiktokPixelId', 'tiktokAccessToken', 'tiktokTestEventCode'] }
        }).lean();
        const sm = {};
        settingsArr.forEach(s => { sm[s.key] = s.value; });

        const ttResult = await fireTikTokPurchaseEvent({
            order,
            pixelId: sm['tiktokPixelId'],
            accessToken: sm['tiktokAccessToken'],
            testEventCode: sm['tiktokTestEventCode'],
        });

        if (ttResult?.success) {
            order.tiktokEventFired = true;
            await order.save();
        }

        return NextResponse.json({
            success: ttResult?.success ?? false,
            result: ttResult,
            orderId: order._id,
            testEventCode: sm['tiktokTestEventCode'] || null,
        });
    } catch (err) {
        console.error('[test-tiktok]', err);
        return NextResponse.json({ error: err.message }, { status: 500 });
    }
}
