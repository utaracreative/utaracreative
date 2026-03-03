import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Order from '@/lib/models/Order';
import { verifyToken, getTokenFromCookies } from '@/lib/auth';
import { cookies } from 'next/headers';

export async function GET(request) {
    try {
        const cookieStore = cookies();
        if (!verifyToken(getTokenFromCookies(cookieStore))) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }
        await dbConnect();

        const { searchParams } = new URL(request.url);
        const mode = searchParams.get('mode') || '7d'; // '7d' | 'month' | 'range'
        const from = searchParams.get('from');
        const to = searchParams.get('to');

        const now = new Date();
        let startDate, endDate;

        if (mode === 'range' && from && to) {
            startDate = new Date(from + 'T00:00:00.000+08:00');
            endDate = new Date(to + 'T23:59:59.999+08:00');
        } else if (mode === 'month') {
            const y = parseInt(searchParams.get('year') || String(now.getFullYear()), 10);
            const m = parseInt(searchParams.get('month') || String(now.getMonth() + 1), 10);
            startDate = new Date(y, m - 1, 1);
            endDate = new Date(y, m, 0, 23, 59, 59, 999);
        } else {
            // default 7 days
            startDate = new Date(now);
            startDate.setDate(now.getDate() - 6);
            startDate.setHours(0, 0, 0, 0);
            endDate = new Date(now);
            endDate.setHours(23, 59, 59, 999);
        }

        // All-time totals (for stat cards)
        const [totalCount, pendingCount, approvedCount, rejectedCount] = await Promise.all([
            Order.countDocuments({}),
            Order.countDocuments({ status: 'pending' }),
            Order.countDocuments({ status: 'approved' }),
            Order.countDocuments({ status: 'rejected' }),
        ]);

        // All-time revenue
        const revenueAgg = await Order.aggregate([
            { $match: { status: 'approved' } },
            { $group: { _id: null, total: { $sum: '$totalAmount' } } }
        ]);
        const revenue = revenueAgg[0]?.total || 0;

        // Chart data for selected period
        const periodOrders = await Order.find({
            status: 'approved',
            createdAt: { $gte: startDate, $lte: endDate }
        }).select('createdAt totalAmount').lean();

        // Build chart buckets based on mode
        const buckets = {};

        if (mode === 'month') {
            // Daily buckets for the month
            const y = parseInt(searchParams.get('year') || String(now.getFullYear()), 10);
            const m = parseInt(searchParams.get('month') || String(now.getMonth() + 1), 10);
            const daysInMonth = new Date(y, m, 0).getDate();
            for (let d = 1; d <= daysInMonth; d++) {
                const label = `${String(d).padStart(2, '0')}`;
                buckets[label] = { date: label, count: 0, revenue: 0 };
            }
            periodOrders.forEach(o => {
                const d = new Date(o.createdAt);
                // Offset for WITA (UTC+8)
                d.setHours(d.getHours() + 8);
                const label = String(d.getDate()).padStart(2, '0');
                if (buckets[label]) {
                    buckets[label].count += 1;
                    buckets[label].revenue += o.totalAmount || 0;
                }
            });
        } else {
            // Daily buckets for 7d / range
            const days = Math.min(Math.ceil((endDate - startDate) / 86400000) + 1, 31);
            for (let i = 0; i < days; i++) {
                const d = new Date(startDate);
                d.setDate(startDate.getDate() + i);
                const label = d.toLocaleDateString('id-ID', { day: '2-digit', month: 'short' });
                buckets[label] = { date: label, count: 0, revenue: 0 };
            }
            periodOrders.forEach(o => {
                const d = new Date(o.createdAt);
                const label = d.toLocaleDateString('id-ID', { day: '2-digit', month: 'short' });
                if (buckets[label]) {
                    buckets[label].count += 1;
                    buckets[label].revenue += o.totalAmount || 0;
                }
            });
        }

        // Period-specific stats for the "period banner"
        const periodRevenue = periodOrders.reduce((s, o) => s + (o.totalAmount || 0), 0);
        const periodOrderCount = periodOrders.length;

        // Recent 5 orders (all-time)
        const recent = await Order.find({}).sort({ createdAt: -1 }).limit(5).lean();

        return NextResponse.json({
            stats: { total: totalCount, pending: pendingCount, approved: approvedCount, rejected: rejectedCount, revenue },
            chart: Object.values(buckets),
            period: { revenue: periodRevenue, orders: periodOrderCount },
            recent,
        });
    } catch (err) {
        console.error('[Dashboard API]', err);
        return NextResponse.json({ error: 'Server error' }, { status: 500 });
    }
}
