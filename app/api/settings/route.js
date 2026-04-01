import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Settings from '@/lib/models/Settings';
import { verifyToken, getTokenFromCookies } from '@/lib/auth';
import { cookies } from 'next/headers';
import { revalidatePath } from 'next/cache';

const KEYS = [
    'pixelId', 'pixelAccessToken', 'pixelTestEventCode',
    'tiktokPixelId', 'tiktokAccessToken', 'tiktokTestEventCode',
    'smtpHost', 'smtpPort', 'smtpUser', 'smtpPass', 'smtpFrom',
    'telegramBotToken', 'telegramChatId', 'telegramBotToken2', 'telegramChatId2', 'emailTemplate', 'productLink',
    'video1Url', 'video2Url', 'video3Url', 'video1Thumb', 'video2Thumb', 'video3Thumb',
    'hargaAsli', 'hargaPromo', 'seatTersisa', 'seatTotal', 'namaKelas', 'badgeText',
    'waAdmin', 'autoRejectDays'
];


export async function GET(request) {
    try {
        const cookieStore = await cookies();
        if (!verifyToken(getTokenFromCookies(cookieStore))) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }
        await dbConnect();
        const settings = await Settings.find({ key: { $in: KEYS } }).lean();
        const map = {};
        settings.forEach(s => { map[s.key] = s.value; });
        return NextResponse.json({ settings: map });
    } catch (err) {
        return NextResponse.json({ error: 'Server error' }, { status: 500 });
    }
}

export async function PUT(request) {
    try {
        const cookieStore = await cookies();
        if (!verifyToken(getTokenFromCookies(cookieStore))) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }
        await dbConnect();
        const body = await request.json();

        const ops = Object.entries(body).map(([key, value]) => ({
            updateOne: {
                filter: { key },
                update: { $set: { key, value } },
                upsert: true,
            }
        }));
        await Settings.bulkWrite(ops);

        // On-demand cache invalidation: purge CDN cache for public endpoints
        // so visitors immediately see updated pricing/settings without waiting for TTL
        try {
            revalidatePath('/api/public-settings');
            revalidatePath('/api/banks');
        } catch (_) { /* revalidatePath is a no-op in non-Vercel environments */ }

        return NextResponse.json({ success: true });
    } catch (err) {
        return NextResponse.json({ error: 'Server error' }, { status: 500 });
    }
}
