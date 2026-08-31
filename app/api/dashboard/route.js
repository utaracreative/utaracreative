import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Order from '@/lib/models/Order';
import { verifyToken, getTokenFromCookies } from '@/lib/auth';
import { cookies } from 'next/headers';
import { memCache } from '@/lib/memCache';

export const dynamic = 'force-dynamic';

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

        // Gunakan cache selama 30 detik untuk dashboard query
        const cacheKey = `dashboard:${mode}:${from || ''}:${to || ''}`;
        
        const data = await memCache(cacheKey, async () => {
            // STRICT WITA DATE LOGIC (+8 hours from UTC)
            const nowUtc = new Date();
            const nowWita = new Date(nowUtc.getTime() + (8 * 60 * 60 * 1000));

            let startDate, endDate;

        if (mode === 'range' && from && to) {
            startDate = new Date(from + 'T00:00:00.000+08:00');
            endDate = new Date(to + 'T23:59:59.999+08:00');
        } else if (mode === 'month') {
            const y = parseInt(searchParams.get('year') || nowWita.toISOString().split('T')[0].split('-')[0], 10);
            const m = parseInt(searchParams.get('month') || nowWita.toISOString().split('T')[0].split('-')[1], 10);
            startDate = new Date(`${y}-${String(m).padStart(2, '0')}-01T00:00:00.000+08:00`);
            const lastDay = new Date(y, m, 0).getDate();
            endDate = new Date(`${y}-${String(m).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}T23:59:59.999+08:00`);
        } else if (mode === 'today') {
            const [yyyy, mm, dd] = nowWita.toISOString().split('T')[0].split('-');
            startDate = new Date(`${yyyy}-${mm}-${dd}T00:00:00.000+08:00`);
            endDate = new Date(`${yyyy}-${mm}-${dd}T23:59:59.999+08:00`);
        } else if (mode === '30d') {
            const [yyyy, mm, dd] = nowWita.toISOString().split('T')[0].split('-');
            endDate = new Date(`${yyyy}-${mm}-${dd}T23:59:59.999+08:00`);

            const startWita = new Date(nowWita.getTime() - (29 * 24 * 60 * 60 * 1000));
            const [sy, sm, sd] = startWita.toISOString().split('T')[0].split('-');
            startDate = new Date(`${sy}-${sm}-${sd}T00:00:00.000+08:00`);
        } else {
            // default 7 days ('7d')
            const [yyyy, mm, dd] = nowWita.toISOString().split('T')[0].split('-');
            endDate = new Date(`${yyyy}-${mm}-${dd}T23:59:59.999+08:00`);

            const startWita = new Date(nowWita.getTime() - (6 * 24 * 60 * 60 * 1000));
            const [sy, sm, sd] = startWita.toISOString().split('T')[0].split('-');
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

        // "Yesterday" bounds
        const dYesterday = new Date(dToday.getTime() - (24 * 60 * 60 * 1000));
        const yesterdayStr = dYesterday.toISOString().split('T')[0];
        const startOfYesterday = new Date(`${yesterdayStr}T00:00:00.000+08:00`);
        const endOfYesterday = new Date(`${yesterdayStr}T23:59:59.999+08:00`);

        // Today totals and Today/Yesterday Revenue
        const [todayTotal, todayApproved, todayRevAgg, yesterdayRevAgg] = await Promise.all([
            Order.countDocuments({ createdAt: { $gte: startOfToday, $lte: endOfToday } }),
            Order.countDocuments({ status: 'approved',
                $or: [
                    { approvedAt: { $gte: startOfToday, $lte: endOfToday } },
                    { approvedAt: { $exists: false }, createdAt: { $gte: startOfToday, $lte: endOfToday } }
                ]
            }),
            Order.aggregate([
                { $match: { status: 'approved', $or: [ { approvedAt: { $gte: startOfToday, $lte: endOfToday } }, { approvedAt: { $exists: false }, createdAt: { $gte: startOfToday, $lte: endOfToday } } ] } },
                { $group: { _id: null, total: { $sum: '$totalAmount' } } }
            ]),
            Order.aggregate([
                { $match: { status: 'approved', $or: [ { approvedAt: { $gte: startOfYesterday, $lte: endOfYesterday } }, { approvedAt: { $exists: false }, createdAt: { $gte: startOfYesterday, $lte: endOfYesterday } } ] } },
                { $group: { _id: null, total: { $sum: '$totalAmount' } } }
            ])
        ]);

        const todayRevenue = todayRevAgg[0]?.total || 0;
        const yesterdayRevenue = yesterdayRevAgg[0]?.total || 0;

        // Fetch two distinct sets of data for the chart:
        const [createdOrders, approvedOrders] = await Promise.all([
            Order.find({ createdAt: { $gte: startDate, $lte: endDate } }).select('createdAt').lean(),
            Order.find({
                status: 'approved',
                $or: [
                    { approvedAt: { $gte: startDate, $lte: endDate } },
                    { approvedAt: { $exists: false }, createdAt: { $gte: startDate, $lte: endDate } },
                    { approvedAt: null, createdAt: { $gte: startDate, $lte: endDate } }
                ]
            }).select('createdAt approvedAt totalAmount').lean()
        ]);

        // Build chart buckets based on mode
        const buckets = {};
        const tzOptions = { timeZone: 'Asia/Makassar' };

        if (mode === 'today') {
            // For today, show 24 hourly buckets based on WITA
            for (let h = 0; h < 24; h++) {
                const label = `${String(h).padStart(2, '0')}:00`;
                buckets[label] = { date: label, orders: 0, closings: 0, revenue: 0 };
            }
        } else if (mode === 'month') {
            const y = parseInt(searchParams.get('year') || String(nowWita.getFullYear()), 10);
            const m = parseInt(searchParams.get('month') || String(nowWita.getMonth() + 1), 10);
            const daysInMonth = new Date(y, m, 0).getDate();
            for (let d = 1; d <= daysInMonth; d++) {
                // Ensure date format "01 Apr", "02 Apr" using localized string in UTC to avoid jitter
                const dateObj = new Date(Date.UTC(y, m - 1, d));
                const label = dateObj.toLocaleDateString('id-ID', { timeZone: 'UTC', day: '2-digit', month: 'short' });
                // We use UTC format because we manually aligned y, m, d to the logical date
                buckets[label] = { date: label, orders: 0, closings: 0, revenue: 0 };
            }
        } else {
            const startWita = new Date(startDate.getTime() + (8 * 60 * 60 * 1000));
            const endWita = new Date(endDate.getTime() + (8 * 60 * 60 * 1000));
            const days = Math.min(Math.ceil((endWita - startWita) / 86400000), 40);
            
            for (let i = 0; i <= days; i++) {
                const d = new Date(startWita.getTime() + (i * 24 * 60 * 60 * 1000));
                const label = d.toLocaleDateString('id-ID', { timeZone: 'UTC', day: '2-digit', month: 'short' });
                if (d.getTime() <= endWita.getTime()) {
                    buckets[label] = { date: label, orders: 0, closings: 0, revenue: 0 };
                }
            }
        }


        console.log("startDate:", startDate, "startOfToday:", startOfToday, "created:", createdOrders.length, "mode:", mode);
        const getBucketLabel = (d) => {
            if (mode === 'today') {
                const witaHour = Number(new Intl.DateTimeFormat('en-US', { ...tzOptions, hour: 'numeric', hour12: false }).format(d));
                return `${String(witaHour === 24 ? 0 : witaHour).padStart(2, '0')}:00`;
            } else {
                return d.toLocaleDateString('id-ID', { ...tzOptions, day: '2-digit', month: 'short' });
            }
        };

        // Populate Orders (Created)
        createdOrders.forEach(o => {
            const label = getBucketLabel(new Date(o.createdAt));
            if (buckets[label]) buckets[label].orders += 1;
        });

        // Populate Closings & Revenue (Approved)
        approvedOrders.forEach(o => {
            const actionDate = new Date(o.approvedAt || o.createdAt);
            const label = getBucketLabel(actionDate);
            if (buckets[label]) {
                buckets[label].closings += 1;
                buckets[label].revenue += o.totalAmount || 0;
            }
        });

        const periodRevenue = approvedOrders.reduce((s, o) => s + (o.totalAmount || 0), 0);
        const periodOrderCount = createdOrders.length;
        const periodClosingCount = approvedOrders.length;

        // Source stats (all-time) - where leads come from
        const sourceAgg = await Order.aggregate([
            { $group: { _id: { $toLower: '$source' }, count: { $sum: 1 } } },
            { $sort: { count: -1 } }
        ]);
        const sourceStats = sourceAgg.map(s => ({ source: s._id || 'organic', count: s.count }));

        // Bank Stats (Facet)
        const [yWita, mWita] = dToday.toISOString().split('T')[0].split('-');
        const startOfThisMonth = new Date(`${yWita}-${mWita}-01T00:00:00.000+08:00`);
        const d7Days = new Date(dToday.getTime() - (6 * 24 * 60 * 60 * 1000));
        const [sy7, sm7, sd7] = d7Days.toISOString().split('T')[0].split('-');
        const startOf7Days = new Date(`${sy7}-${sm7}-${sd7}T00:00:00.000+08:00`);

        const bankAgg = await Order.aggregate([
            {
                $facet: {
                    lifetime: [
                        { $group: { _id: "$bankName", count: { $sum: 1 } } }
                    ],
                    month: [
                        { $match: { createdAt: { $gte: startOfThisMonth } } },
                        { $group: { _id: "$bankName", count: { $sum: 1 } } }
                    ],
                    week: [
                        { $match: { createdAt: { $gte: startOf7Days } } },
                        { $group: { _id: "$bankName", count: { $sum: 1 } } }
                    ],
                    today: [
                        { $match: { createdAt: { $gte: startOfToday, $lte: endOfToday } } },
                        { $group: { _id: "$bankName", count: { $sum: 1 } } }
                    ]
                }
            }
        ]);

        const facetData = bankAgg[0] || {};
        const bankMap = {};
        const addToMap = (arr, key) => {
            if (!arr) return;
            arr.forEach(b => {
                const name = b._id || 'Unknown';
                if (!bankMap[name]) bankMap[name] = { bankName: name, today: 0, week: 0, month: 0, lifetime: 0 };
                bankMap[name][key] = b.count;
            });
        };
        addToMap(facetData.lifetime, 'lifetime');
        addToMap(facetData.month, 'month');
        addToMap(facetData.week, 'week');
        addToMap(facetData.today, 'today');
        
        const bankStats = Object.values(bankMap).sort((a, b) => b.lifetime - a.lifetime);

        // Recent 5 orders (all-time)
        const recent = await Order.find({}).sort({ createdAt: -1 }).limit(5).lean();

        return {
            stats: {
                total: totalCount, pending: pendingCount, approved: approvedCount, rejected: rejectedCount, revenue,
                todayTotal, todayApproved, todayRevenue, yesterdayRevenue
            },
            chart: Object.values(buckets),
            period: { revenue: periodRevenue, orders: periodOrderCount, closings: periodClosingCount },
            recent,
            sourceStats,
            bankStats,
        };
        }, 30 /* TTL 30 Seconds */);

        return NextResponse.json(data);
    } catch (err) {
        console.error('[Dashboard API]', err);
        return NextResponse.json({ error: 'Server error' }, { status: 500 });
    }
}
