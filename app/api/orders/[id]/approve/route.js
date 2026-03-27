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

        // Get product link
        const productLinkSetting = await Settings.findOne({ key: 'productLink' });
        const productLink = productLinkSetting?.value || '';

        // Send approval email — always retry if not yet sent
        let emailError = null;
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

        // Fire Facebook Pixel Purchase event via Conversions API
        if (!order.pixelEventFired) {
            const [pixelIdSetting, tokenSetting, testCodeSetting] = await Promise.all([
                Settings.findOne({ key: 'pixelId' }),
                Settings.findOne({ key: 'pixelAccessToken' }),
                Settings.findOne({ key: 'pixelTestEventCode' }),
            ]);
            const pixelResult = await firePurchaseEvent({
                order,
                pixelId: pixelIdSetting?.value,
                accessToken: tokenSetting?.value,
                testEventCode: testCodeSetting?.value,
            });
            // Only mark as fired if the API call actually succeeded
            if (pixelResult?.success) {
                order.pixelEventFired = true;
                await order.save();
                console.log('[Approve] Pixel Purchase event fired successfully for order', order._id);
            } else {
                console.error('[Approve] Pixel event FAILED for order', order._id, pixelResult);
            }
        }

        // Fire TikTok Pixel Purchase event via Events API
        if (!order.tiktokEventFired) {
            const [ttPixelIdSetting, ttTokenSetting, ttTestCodeSetting] = await Promise.all([
                Settings.findOne({ key: 'tiktokPixelId' }),
                Settings.findOne({ key: 'tiktokAccessToken' }),
                Settings.findOne({ key: 'tiktokTestEventCode' }),
            ]);
            const ttResult = await fireTikTokPurchaseEvent({
                order,
                pixelId: ttPixelIdSetting?.value,
                accessToken: ttTokenSetting?.value,
                testEventCode: ttTestCodeSetting?.value,
            });
            if (ttResult?.success) {
                order.tiktokEventFired = true;
                await order.save();
                console.log('[Approve] TikTok Pixel event fired successfully for order', order._id);
            } else if (ttResult?.reason !== 'not_configured') {
                console.error('[Approve] TikTok Pixel event FAILED for order', order._id, ttResult);
            }
        }

        // Telegram Notification
        const [botTokenSetting, chatIdSetting] = await Promise.all([
            Settings.findOne({ key: 'telegramBotToken' }),
            Settings.findOne({ key: 'telegramChatId' })
        ]);

        const botToken = botTokenSetting?.value;
        const chatId = chatIdSetting?.value;

        if (botToken && chatId) {
            try {
                const now = new Date().toLocaleString('id-ID', {
                    timeZone: 'Asia/Makassar',
                    day: '2-digit', month: 'short', year: 'numeric',
                    hour: '2-digit', minute: '2-digit'
                });

                const text = [
                    `🎉 *PEMBAYARAN DIKONFIRMASI!*`,
                    `━━━━━━━━━━━━━━━━━━━━`,
                    ``,
                    `👤 *Nama:* ${order.name}`,
                    `📧 *Email:* ${order.email}`,
                    `📱 *WhatsApp:* ${order.phone}`,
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

                await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        chat_id: chatId,
                        text,
                        parse_mode: 'Markdown'
                    }),
                });
            } catch (err) {
                console.error('[Telegram Error]', err);
            }
        }

        return NextResponse.json({ 
            success: true, 
            order,
            ...(emailError && { emailWarning: `Email gagal dikirim: ${emailError}` })
        });
    } catch (err) {
        console.error(err);
        return NextResponse.json({ error: 'Server error' }, { status: 500 });
    }
}
