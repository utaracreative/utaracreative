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

        const res = NextResponse.json({ order: { ...order, waAdmin } });
        res.headers.set('Cache-Control', 'no-store');
        return res;
    } catch (err) {
        return NextResponse.json({ error: 'Server error' }, { status: 500 });
    }
}

export async function PATCH(request, { params }) {
    try {
        await dbConnect();
        const body = await request.json();

        // Allow public update ONLY for paymentProofUrl (buyer uploading proof)
        // All other fields require admin auth
        const isProofUpload = Object.keys(body).length === 1 && body.paymentProofUrl !== undefined;
        if (!isProofUpload) {
            const cookieStore = cookies();
            if (!verifyToken(getTokenFromCookies(cookieStore))) {
                return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
            }
        }

        if (body.status === 'approved') {
            const existingOrder = await Order.findById(params.id).select('status approvedAt').lean();
            if (existingOrder && !existingOrder.approvedAt) {
                body.approvedAt = new Date();
            }
        }

        const order = await Order.findByIdAndUpdate(params.id, body, { new: true });
        if (!order) return NextResponse.json({ error: 'Order not found' }, { status: 404 });

        // If proof uploaded, send telegram notification
        if (body.paymentProofUrl && order) {
            try {
                const Settings = (await import('@/lib/models/Settings')).default;
                // ONE batch query for both Telegram settings
                const settingsArr = await Settings.find({
                    key: { $in: ['telegramBotToken', 'telegramChatId', 'telegramBotToken2', 'telegramChatId2'] }
                }).lean();
                const sm = {};
                settingsArr.forEach(s => { sm[s.key] = s.value; });
                const botToken = sm['telegramBotToken'];
                const chatId = sm['telegramChatId'];
                const botToken2 = sm['telegramBotToken2'];
                const chatId2 = sm['telegramChatId2'];

                if (botToken && chatId || botToken2 && chatId2) {
                    const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
                    const dashboardLink = `${baseUrl}/admin/orders`;

                    const now = new Date().toLocaleString('id-ID', {
                        timeZone: 'Asia/Makassar',
                        day: '2-digit', month: 'short', year: 'numeric',
                        hour: '2-digit', minute: '2-digit'
                    });

                    const text = [
                        `📸 *BUKTI TRANSFER DIUPLOAD!*`,
                        `━━━━━━━━━━━━━━━━━━━━`,
                        ``,
                        `👤 *Nama:* ${order.name}`,
                        `📧 *Email:* ${order.email}`,
                        ``,
                        `💰 *Tagihan:* \`Rp ${order.totalAmount.toLocaleString('id-ID')}\``,
                        `🏦 *Bank:* ${order.bankName}`,
                        ``,
                        `━━━━━━━━━━━━━━━━━━━━`,
                        `🆔 \`${order._id}\``,
                        `🕐 ${now} WITA`,
                        ``,
                        `✅ *Segera verifikasi di admin panel:*`,
                        `👉 ${dashboardLink}`,
                    ].join('\n');

                    const sendTelegramMsg = (token, id) => fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ chat_id: id, text, parse_mode: 'Markdown' }),
                    });

                    const jobs = [];
                    if (botToken && chatId) jobs.push(sendTelegramMsg(botToken, chatId));
                    if (botToken2 && chatId2) jobs.push(sendTelegramMsg(botToken2, chatId2));
                    await Promise.allSettled(jobs);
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
