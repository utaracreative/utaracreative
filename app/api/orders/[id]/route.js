import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Order from '@/lib/models/Order';
import { verifyToken, getTokenFromCookies } from '@/lib/auth';
import { cookies } from 'next/headers';

// Allow larger payloads just in case
export const maxDuration = 60;

export async function GET(request, { params }) {
    try {
        await dbConnect();
        const order = await Order.findById(params.id).lean();
        if (!order) return NextResponse.json({ error: 'Order not found' }, { status: 404 });

        let waAdmin = '6281234567890';
        try {
            const Settings = (await import('@/lib/models/Settings')).default;
            const s = await Settings.findOne({ key: 'waAdmin' });
            if (s && s.value) waAdmin = s.value;
        } catch { }

        return NextResponse.json({ order: { ...order, waAdmin } });
    } catch (err) {
        return NextResponse.json({ error: 'Server error' }, { status: 500 });
    }
}

export async function PATCH(request, { params }) {
    try {
        const cookieStore = cookies();
        if (!verifyToken(getTokenFromCookies(cookieStore))) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }
        await dbConnect();
        const body = await request.json();
        const order = await Order.findByIdAndUpdate(params.id, body, { new: true });

        // If proof uploaded, send telegram notification
        if (body.paymentProofUrl && order) {
            try {
                const Settings = (await import('@/lib/models/Settings')).default;
                const [botTokenSetting, chatIdSetting] = await Promise.all([
                    Settings.findOne({ key: 'telegramBotToken' }),
                    Settings.findOne({ key: 'telegramChatId' })
                ]);
                const botToken = botTokenSetting?.value;
                const chatId = chatIdSetting?.value;

                if (botToken && chatId) {
                    const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
                    const dashboardLink = `${baseUrl}/admin/orders`;

                    const text = `📎 *BUKTI TRANSFER DIUPLOAD* 📎\n\n` +
                        `👤 *Nama:* ${order.name}\n` +
                        `💰 *Tagihan:* Rp ${order.totalAmount.toLocaleString('id-ID')}\n` +
                        `🆔 *Order ID:* \`${order._id}\`\n\n` +
                        `Cek admin panel untuk verifikasi:\n${dashboardLink}`;

                    fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                            chat_id: chatId,
                            text: text,
                            parse_mode: 'Markdown'
                        }),
                    }).catch(err => console.error('[Telegram Proof Notif Error]', err));
                }
            } catch (err) {
                console.error('[Telegram Logic Error PATCH]', err);
            }
        }

        return NextResponse.json({ order });
    } catch (err) {
        return NextResponse.json({ error: 'Server error' }, { status: 500 });
    }
}

export async function DELETE(request, { params }) {
    try {
        const cookieStore = cookies();
        if (!verifyToken(getTokenFromCookies(cookieStore))) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }
        await dbConnect();
        await Order.findByIdAndDelete(params.id);
        return NextResponse.json({ success: true });
    } catch (err) {
        return NextResponse.json({ error: 'Server error' }, { status: 500 });
    }
}
