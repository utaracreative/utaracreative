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
        const mode = searchParams.get('mode') || '7d'; // 'today' | '7d' | '30d' | 'month' | 'range'
        const from = searchParams.get('from');
        const to = searchParams.get('to');

        // STRICT WITA DATE LOGIC (+8 hours from UTC)
        const nowUtc = new Date();
        const nowWita = new Date(nowUtc.getTime() + (8 * 60 * 60 * 1000));

        let startDate, endDate;

        if (mode === 'range' && from && to) {
            startDate = new Date(from + 'T00:00:00.000+08:00');
            endDate = new Date(to + 'T23:59:59.999+08:00');
        } else if (mode === 'month') {
            const y = parseInt(searchParams.get('year') || String(nowWita.getFullYear()), 10);
            const m = parseInt(searchParams.get('month') || String(nowWita.getMonth() + 1), 10);
            startDate = new Date(`${y}-${String(m).padStart(2, '0')}-01T00:00:00.000+08:00`);
            const lastDay = new Date(y, m, 0).getDate();
            endDate = new Date(`${y}-${String(m).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}T23:59:59.999+08:00`);
        } else if (mode === 'today') {
            const yyyy = nowWita.getFullYear();
            const mm = String(nowWita.getMonth() + 1).padStart(2, '0');
            const dd = String(nowWita.getDate()).padStart(2, '0');
            startDate = new Date(`${yyyy}-${mm}-${dd}T00:00:00.000+08:00`);
            endDate = new Date(`${yyyy}-${mm}-${dd}T23:59:59.999+08:00`);
        } else if (mode === '30d') {
            const yyyy = nowWita.getFullYear();
            const mm = String(nowWita.getMonth() + 1).padStart(2, '0');
            const dd = String(nowWita.getDate()).padStart(2, '0');
            endDate = new Date(`${yyyy}-${mm}-${dd}T23:59:59.999+08:00`);

            const startWita = new Date(nowWita.getTime() - (29 * 24 * 60 * 60 * 1000));
            const sy = startWita.getFullYear();
            const sm = String(startWita.getMonth() + 1).padStart(2, '0');
            const sd = String(startWita.getDate()).padStart(2, '0');
            startDate = new Date(`${sy}-${sm}-${sd}T00:00:00.000+08:00`);
        } else {
            // default 7 days ('7d')
            const yyyy = nowWita.getFullYear();
            const mm = String(nowWita.getMonth() + 1).padStart(2, '0');
            const dd = String(nowWita.getDate()).padStart(2, '0');
            endDate = new Date(`${yyyy}-${mm}-${dd}T23:59:59.999+08:00`);

            const startWita = new Date(nowWita.getTime() - (6 * 24 * 60 * 60 * 1000));
            const sy = startWita.getFullYear();
            const sm = String(startWita.getMonth() + 1).padStart(2, '0');
            const sd = String(startWita.getDate()).padStart(2, '0');
            startDate = new Date(`${sy}-${sm}-${sd}T00:00:00.000+08:00`);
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

        // "Today" bounds dynamically tracking WITA (+8)
        const dToday = new Date(new Date().getTime() + (8 * 60 * 60 * 1000));
        const todayStr = dToday.toISOString().split('T')[0];
        const startOfToday = new Date(`${todayStr}T00:00:00.000+08:00`);
        const endOfToday = new Date(`${todayStr}T23:59:59.999+08:00`);

        // Today totals
        const [todayTotal, todayApproved] = await Promise.all([
            Order.countDocuments({ createdAt: { $gte: startOfToday, $lte: endOfToday } }),
            Order.countDocuments({ status: 'approved', createdAt: { $gte: startOfToday, $lte: endOfToday } })
        ]);

        // Chart data for selected period
        const periodOrders = await Order.find({
            status: 'approved',
            createdAt: { $gte: startDate, $lte: endDate }
        }).select('createdAt totalAmount').lean();

        // Build chart buckets based on mode
        const buckets = {};
        const tzOptions = { timeZone: 'Asia/Makassar' };

        if (mode === 'today') {
            // For today, show 24 hourly buckets based on WITA
            for (let h = 0; h < 24; h++) {
                const label = `${String(h).padStart(2, '0')}:00`;
                buckets[label] = { date: label, count: 0, revenue: 0 };
            }
            periodOrders.forEach(o => {
                const d = new Date(o.createdAt);
                // Get hour in WITA
                const witaHour = Number(new Intl.DateTimeFormat('en-US', { ...tzOptions, hour: 'numeric', hour12: false }).format(d));
                const label = `${String(witaHour === 24 ? 0 : witaHour).padStart(2, '0')}:00`;
                if (buckets[label]) {
                    buckets[label].count += 1;
                    buckets[label].revenue += o.totalAmount || 0;
                }
            });
        } else if (mode === 'month') {
            // Daily buckets for the month
            const y = parseInt(searchParams.get('year') || String(nowWita.getFullYear()), 10);
            const m = parseInt(searchParams.get('month') || String(nowWita.getMonth() + 1), 10);
            const daysInMonth = new Date(y, m, 0).getDate();
            for (let d = 1; d <= daysInMonth; d++) {
                const label = `${String(d).padStart(2, '0')}`;
                buckets[label] = { date: label, count: 0, revenue: 0 };
            }
            periodOrders.forEach(o => {
                const d = new Date(o.createdAt);
                const witaDay = new Intl.DateTimeFormat('en-US', { ...tzOptions, day: '2-digit' }).format(d);
                if (buckets[witaDay]) {
                    buckets[witaDay].count += 1;
                    buckets[witaDay].revenue += o.totalAmount || 0;
                }
            });
        } else {
            // Daily buckets for 7d / 30d / range
            const startWita = new Date(startDate.getTime() + (8 * 60 * 60 * 1000));
            const endWita = new Date(endDate.getTime() + (8 * 60 * 60 * 1000));
            const days = Math.min(Math.ceil((endWita - startWita) / 86400000) + 1, 40);

            for (let i = 0; i < days; i++) {
                // Generate chronological buckets using manual offset just for the loop boundaries
                const d = new Date(startWita.getTime() + (i * 24 * 60 * 60 * 1000));
                // We simulate it as UTC to grab the day/month safely
                const label = d.toLocaleDateString('id-ID', { timeZone: 'UTC', day: '2-digit', month: 'short' });
                buckets[label] = { date: label, count: 0, revenue: 0 };
            }
            periodOrders.forEach(o => {
                const d = new Date(o.createdAt);
                const label = d.toLocaleDateString('id-ID', { ...tzOptions, day: '2-digit', month: 'short' });
                if (buckets[label]) {
                    buckets[label].count += 1;
                    buckets[label].revenue += o.totalAmount || 0;
                }
            });
        }

        // Period-specific stats for the "period banner"
        const periodRevenue = periodOrders.reduce((s, o) => s + (o.totalAmount || 0), 0);
        const periodOrderCount = periodOrders.length;

        // Source stats (all-time) - where leads come from
        const sourceAgg = await Order.aggregate([
            { $group: { _id: { $toLower: '$source' }, count: { $sum: 1 } } },
            { $sort: { count: -1 } }
        ]);
        const sourceStats = sourceAgg.map(s => ({ source: s._id || 'organic', count: s.count }));

        // Recent 5 orders (all-time)
        const recent = await Order.find({}).sort({ createdAt: -1 }).limit(5).lean();

        return NextResponse.json({
            stats: {
                total: totalCount, pending: pendingCount, approved: approvedCount, rejected: rejectedCount, revenue,
                todayTotal, todayApproved
            },
            chart: Object.values(buckets),
            period: { revenue: periodRevenue, orders: periodOrderCount },
            recent,
            sourceStats,
        });
    } catch (err) {
        console.error('[Dashboard API]', err);
        return NextResponse.json({ error: 'Server error' }, { status: 500 });
    }
}
