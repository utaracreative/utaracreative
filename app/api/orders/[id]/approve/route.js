import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Order from '@/lib/models/Order';
import Settings from '@/lib/models/Settings';
import { sendApprovalEmail } from '@/lib/sendEmail';
import { firePurchaseEvent } from '@/lib/facebookPixel';
import { fireTikTokPurchaseEvent } from '@/lib/tiktokPixel';
import { verifyToken, getTokenFromCookies } from '@/lib/auth';
import { cookies } from 'next/headers';

export async function POST(request, { params }) {
    try {
        const cookieStore = cookies();
        if (!verifyToken(getTokenFromCookies(cookieStore))) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        await dbConnect();
        const order = await Order.findById(params.id);
        if (!order) return NextResponse.json({ error: 'Order not found' }, { status: 404 });

        order.status = 'approved';
        order.approvedAt = new Date();
        await order.save();

        // ONE batch query for all settings needed
        const settingsArr = await Settings.find({
            key: { $in: ['productLink', 'pixelId', 'pixelAccessToken', 'pixelTestEventCode', 'tiktokPixelId', 'tiktokAccessToken', 'tiktokTestEventCode', 'telegramBotToken', 'telegramChatId', 'telegramBotToken2', 'telegramChatId2'] }
        }).lean();
        const sm = {};
        settingsArr.forEach(s => { sm[s.key] = s.value; });

        // RUN BACKGROUND PROCESS:
        // Supaya Admin tidak stuck nunggu loading berdetik-detik saat tekan approve
        (async () => {
            const productLink = sm['productLink'] || '';
            let emailError = null;

            // 1. Send approval email
            if (!order.emailSent) {
                const emailResult = await sendApprovalEmail({ order, productLink });
                if (emailResult.success) {
                    order.emailSent = true;
                    await order.save();
                    console.log('[Approve] Email sent successfully to', order.email);
                } else {
                    emailError = emailResult.error;
                    console.error('[Approve] Email FAILED for order', order._id, emailResult.error);
                }
            }

            // 2. Fire Facebook Pixel
            if (!order.pixelEventFired) {
                const pixelResult = await firePurchaseEvent({
                    order,
                    pixelId: sm['pixelId'],
                    accessToken: sm['pixelAccessToken'],
                    testEventCode: sm['pixelTestEventCode'],
                });
                if (pixelResult?.success) {
                    order.pixelEventFired = true;
                    await order.save();
                    console.log('[Approve] Pixel Purchase event fired successfully for order', order._id);
                } else {
                    console.error('[Approve] Pixel event FAILED for order', order._id, pixelResult);
                }
            }

            // 3. Fire TikTok Pixel
            if (!order.tiktokEventFired) {
                const ttResult = await fireTikTokPurchaseEvent({
                    order,
                    pixelId: sm['tiktokPixelId'],
                    accessToken: sm['tiktokAccessToken'],
                    testEventCode: sm['tiktokTestEventCode'],
                });
                if (ttResult?.success) {
                    order.tiktokEventFired = true;
                    await order.save();
                    console.log('[Approve] TikTok Pixel event fired successfully for order', order._id);
                } else if (ttResult?.reason !== 'not_configured') {
                    console.error('[Approve] TikTok Pixel event FAILED for order', order._id, ttResult);
                }
            }

            // 4. Telegram Notification
            const botToken = sm['telegramBotToken'];
            const chatId = sm['telegramChatId'];
            const botToken2 = sm['telegramBotToken2'];
            const chatId2 = sm['telegramChatId2'];

            if ((botToken && chatId) || (botToken2 && chatId2)) {
                try {
                    const now = new Date().toLocaleString('id-ID', {
                        timeZone: 'Asia/Makassar',
                        day: '2-digit', month: 'short', year: 'numeric',
                        hour: '2-digit', minute: '2-digit'
                    });

                    const sourceLabels = {
                        tiktok:    '🎵 TikTok Ads',
                        facebook:  '📘 Facebook Ads',
                        instagram: '📸 Instagram Ads',
                        google:    '🔍 Google Ads',
                        organic:   '🌱 Organik',
                    };
                    const sourceLabel = sourceLabels[order.source] || `🔗 ${order.source || 'Organik'}`;

                    const text = [
                        `🎉 *PEMBAYARAN DIKONFIRMASI!*`,
                        `━━━━━━━━━━━━━━━━━━━━`,
                        ``,
                        `👤 *Nama:* ${order.name}`,
                        `📧 *Email:* ${order.email}`,
                        `📱 *WhatsApp:* ${order.phone}`,
                        `📣 *Sumber:* ${sourceLabel}`,
                        ``,
                        `💵 *Revenue:*`,
                        `┗ \`Rp ${order.totalAmount.toLocaleString('id-ID')}\` ✅`,
                        ``,
                        `📨 _${emailError ? '⚠️ GAGAL kirim email akses ke buyer! Error: ' + emailError : 'Email akses kelas sudah dikirim ke pembeli.'}_`,
                        ``,
                        `━━━━━━━━━━━━━━━━━━━━`,
                        `🆔 \`${order._id}\``,
                        `🕐 ${now} WITA`,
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
                } catch (err) {
                    console.error('[Telegram Error]', err);
                }
            }
        })().catch(err => console.error('[Approve Background Taks Error]', err));

        // Langsung return success agar UI cepat nge-respond
        return NextResponse.json({ success: true, order });
    } catch (err) {
        console.error(err);
        return NextResponse.json({ error: 'Server error' }, { status: 500 });
    }
}
