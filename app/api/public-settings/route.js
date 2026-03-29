import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Settings from '@/lib/models/Settings';
import Order from '@/lib/models/Order';

// Cache at CDN/Vercel edge: fresh 60s, stale for up to 5 min
// Response is cached by Vercel Edge Network via Cache-Control header.
// On-demand cache purge happens when admin saves settings (see /api/settings PUT)
export const dynamic = 'force-dynamic';

// Public keys safe to expose to anyone visiting the landing page
const PUBLIC_KEYS = [
    'hargaAsli', 'hargaPromo', 'seatTersisa', 'seatTotal', 'namaKelas', 'badgeText',
    'video1Url', 'video2Url', 'video3Url', 'pixelId', 'waAdmin'
];

export async function GET() {
    try {
        await dbConnect();

        const [settings, recentOrdersData] = await Promise.all([
            Settings.find({ key: { $in: PUBLIC_KEYS } }).lean(),
            Order.find({ status: 'approved' })
                .sort({ approvedAt: -1 })
                .limit(10)
                .select('name approvedAt createdAt')
                .lean()
        ]);

        const map = {};
        settings.forEach(s => { map[s.key] = s.value; });

        const CITIES = ['Jakarta', 'Surabaya', 'Bandung', 'Medan', 'Semarang', 'Makassar', 'Palembang', 'Yogyakarta', 'Malang', 'Bali', 'Depok', 'Bekasi', 'Tangerang', 'Bogor'];

        const recentOrders = recentOrdersData.map((order, i) => {
            const parts = order.name.trim().split(' ');
            let displayName = parts[0];
            if (parts.length > 1) {
                displayName += ' ' + parts[1].charAt(0).toUpperCase() + '.';
            }

            return {
                name: displayName,
                city: CITIES[i % CITIES.length], // Pick consistent random-ish city based on index
                timestamp: order.approvedAt || order.createdAt
            };
        });

        const res = NextResponse.json({ settings: map, recentOrders });
        res.headers.set('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=300');
        return res;
    } catch (err) {
        // Return empty settings/orders if DB is not available – page will use fallback values
        return NextResponse.json({ settings: {}, recentOrders: [] });
    }
}
