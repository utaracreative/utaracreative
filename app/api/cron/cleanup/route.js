import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Order from '@/lib/models/Order';
import Settings from '@/lib/models/Settings';

export const dynamic = 'force-dynamic';

/**
 * Cron job: cleanup old payment proofs & expired orders.
 * Called by Vercel Cron (see vercel.json) or an external scheduler every hour.
 * Secured by CRON_SECRET env variable.
 *
 * Route: GET /api/cron/cleanup?token=<CRON_SECRET>
 */
export async function GET(request) {
    const { searchParams } = new URL(request.url);
    const token = searchParams.get('token');
    const authHeader = request.headers.get('authorization');
    const expectedToken = process.env.CRON_SECRET;

    if (expectedToken) {
        const isQueryValid = token === expectedToken;
        const isHeaderValid = authHeader === `Bearer ${expectedToken}`;
        if (!isQueryValid && !isHeaderValid) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }
    }

    try {
        await dbConnect();

        // 1. Remove payment proof URLs for approved orders older than 2 hours
        const twoHoursAgo = new Date(Date.now() - 2 * 60 * 60 * 1000);
        const proofCleanup = await Order.updateMany(
            {
                status: 'approved',
                paymentProofUrl: { $ne: '' },
                $or: [
                    { approvedAt: { $lt: twoHoursAgo } },
                    { approvedAt: { $exists: false }, updatedAt: { $lt: twoHoursAgo } }
                ]
            },
            { $set: { paymentProofUrl: '' } }
        );

        // Fetch dynamic auto-reject days from Settings, fallback to 3
        const autoRejectSetting = await Settings.findOne({ key: 'autoRejectDays' }).lean();
        let autoRejectDays = 3;
        if (autoRejectSetting && autoRejectSetting.value && !isNaN(parseInt(autoRejectSetting.value, 10))) {
            autoRejectDays = parseInt(autoRejectSetting.value, 10);
        }

        // 2. Auto-reject pending orders older than dynamic days limit (e.g. 3 days)
        const rejectThresholdDate = new Date(Date.now() - autoRejectDays * 24 * 60 * 60 * 1000);
        const stalePending = await Order.updateMany(
            {
                status: 'pending',
                createdAt: { $lt: rejectThresholdDate },
                reminderSent: true // Only auto-reject if reminder was already sent
            },
            { $set: { status: 'rejected' } }
        );

        return NextResponse.json({
            success: true,
            proofsCleaned: proofCleanup.modifiedCount,
            stalePendingRejected: stalePending.modifiedCount,
            timestamp: new Date().toISOString(),
        });
    } catch (err) {
        console.error('[Cron Cleanup Error]', err);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
