import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Settings from '@/lib/models/Settings';

export const dynamic = 'force-dynamic';

// Public keys safe to expose to anyone visiting the landing page
const PUBLIC_KEYS = [
    'hargaAsli', 'hargaPromo', 'seatTersisa', 'seatTotal', 'namaKelas', 'badgeText',
    'video1Url', 'video2Url', 'video3Url', 'pixelId', 'waAdmin'
];

export async function GET() {
    try {
        await dbConnect();
        const settings = await Settings.find({ key: { $in: PUBLIC_KEYS } }).lean();
        const map = {};
        settings.forEach(s => { map[s.key] = s.value; });
        return NextResponse.json({ settings: map });
    } catch (err) {
        // Return empty settings if DB is not available – page will use fallback values
        return NextResponse.json({ settings: {} });
    }
}
