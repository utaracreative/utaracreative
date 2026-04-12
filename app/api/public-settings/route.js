import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Settings from '@/lib/models/Settings';
import Order from '@/lib/models/Order';
import { memCache } from '@/lib/memCache';

// Di VPS, proses Node persistent jadi in-memory cache sangat efektif.
// Mayoritas visitor tidak akan hit MongoDB sama sekali.
export const dynamic = 'force-dynamic'; // tetap dynamic agar tidak di-freeze Next.js

// Public keys safe to expose to anyone visiting the landing page
const PUBLIC_KEYS = [
    'hargaAsli', 'hargaPromo', 'seatTersisa', 'seatTotal', 'namaKelas', 'badgeText',
    'video1Url', 'video2Url', 'video3Url', 'pixelId', 'waAdmin'
];

const CITIES = ['Jakarta', 'Surabaya', 'Bandung', 'Medan', 'Semarang', 'Makassar', 'Palembang', 'Yogyakarta', 'Malang', 'Bali', 'Depok', 'Bekasi', 'Tangerang', 'Bogor'];

export async function GET() {
    try {
        const data = await memCache('public-settings', async () => {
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

            const recentOrders = recentOrdersData.map((order, i) => {
                const parts = order.name.trim().split(' ');
                let displayName = parts[0];
                if (parts.length > 1) {
                    displayName += ' ' + parts[1].charAt(0).toUpperCase() + '.';
                }
                return {
                    name: displayName,
                    city: CITIES[i % CITIES.length],
                    timestamp: order.approvedAt || order.createdAt
                };
            });

            return { settings: map, recentOrders };
        }, 60); // Cache 60 detik

        const res = NextResponse.json(data);
        res.headers.set('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=300');
        return res;
    } catch (err) {
        return NextResponse.json({ settings: {}, recentOrders: [] });
    }
}
