import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Order from '@/lib/models/Order';
import { sendReminderEmail } from '@/lib/sendEmail';

export const dynamic = 'force-dynamic';

export async function GET(request) {
    // Optional basic protection via token param
    // Set CRON_SECRET in your .env.local to secure this route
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

        // Target: Orders created > 24 hours ago that are still pending and haven't had a reminder
        const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);

        const pendingOrders = await Order.find({
            status: 'pending',
            createdAt: { $lt: twentyFourHoursAgo },
            reminderSent: { $ne: true }
        });

        const results = {
            totalPendingOld: pendingOrders.length,
            success: 0,
            failed: 0,
            errors: []
        };

        for (const order of pendingOrders) {
            try {
                const res = await sendReminderEmail({ order });

                if (res && res.success) {
                    order.reminderSent = true;
                    await order.save();
                    results.success++;
                } else {
                    // Mark as sent anyway so we don't spam invalid emails endlessly in the next cron run
                    order.reminderSent = true;
                    await order.save();
                    results.failed++;
                    results.errors.push(`Send failed for ${order._id}: ${res?.error}`);
                }
            } catch (err) {
                results.failed++;
                results.errors.push(`Exception for ${order._id}: ${err.message}`);
            }
        }

        return NextResponse.json({ message: 'Reminders processed successfully', results });

    } catch (err) {
        console.error('[Cron Reminder Error]', err);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
