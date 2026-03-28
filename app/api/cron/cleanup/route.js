import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Order from '@/lib/models/Order';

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

        // 2. Auto-reject pending orders older than 3 days (optional safeguard)
        const threeDaysAgo = new Date(Date.now() - 3 * 24 * 60 * 60 * 1000);
        const stalePending = await Order.updateMany(
            {
                status: 'pending',
                createdAt: { $lt: threeDaysAgo },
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
