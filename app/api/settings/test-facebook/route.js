import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Settings from '@/lib/models/Settings';
import { verifyToken, getTokenFromCookies } from '@/lib/auth';
import { cookies } from 'next/headers';
import { firePurchaseEvent } from '@/lib/facebookPixel';

export async function POST(request) {
    try {
        const cookieStore = await cookies();
        if (!verifyToken(getTokenFromCookies(cookieStore))) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        await dbConnect();

        // Use provided pixel settings if testing unsaved inputs, otherwise read from DB
        const body = await request.json().catch(() => ({}));
        let { pixelId, pixelAccessToken, pixelTestEventCode } = body;

        if (!pixelId || !pixelAccessToken) {
            const settingsArr = await Settings.find({
                key: { $in: ['pixelId', 'pixelAccessToken', 'pixelTestEventCode'] }
            }).lean();
            const sm = {};
            settingsArr.forEach(s => { sm[s.key] = s.value; });

            pixelId = pixelId || sm.pixelId;
            pixelAccessToken = pixelAccessToken || sm.pixelAccessToken;
            pixelTestEventCode = pixelTestEventCode !== undefined ? pixelTestEventCode : sm.pixelTestEventCode;
        }

        if (!pixelId || !pixelAccessToken) {
            return NextResponse.json({ error: 'Pixel ID atau Access Token belum diisi' }, { status: 400 });
        }

        const dummyOrder = {
            _id: 'test_' + Date.now(),
            name: 'Test Pembeli',
            email: 'test.buyer@example.com',
            phone: '081234567890',
            totalAmount: 149000,
            productName: 'Test Event - Kelas Dunia Konten',
            createdAt: new Date(),
            source: 'test',
        };

        const result = await firePurchaseEvent({
            order: dummyOrder,
            pixelId,
            accessToken: pixelAccessToken,
            testEventCode: pixelTestEventCode || undefined,
        });

        if (!result.success) {
            return NextResponse.json({
                error: result.error?.message || result.error || 'Gagal mengirim test event ke Facebook Conversions API'
            }, { status: 400 });
        }

        return NextResponse.json({
            success: true,
            message: 'Test event Purchase berhasil dikirim ke Meta Events Manager!',
            response: result.response,
        });
    } catch (err) {
        console.error('[Test Facebook API]', err);
        return NextResponse.json({ error: 'Server error saat test Facebook Pixel' }, { status: 500 });
    }
}
