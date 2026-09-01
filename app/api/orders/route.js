import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Order from '@/lib/models/Order';
import BankAccount from '@/lib/models/BankAccount';
import { verifyToken, getTokenFromCookies } from '@/lib/auth';
import { cookies } from 'next/headers';
import Settings from '@/lib/models/Settings';
import { sendPendingPaymentEmail } from '@/lib/sendEmail';

export const dynamic = 'force-dynamic';

function generateUniqueCode() {
    return Math.floor(Math.random() * 899) + 100; // 100-999
}

export async function POST(request) {
    try {
        await dbConnect();
        const body = await request.json();
        const { name, email, phone, bankId, source, productName, customAmount } = body;

        if (!name || !email || !phone || !bankId) {
            return NextResponse.json({ error: 'Data tidak lengkap' }, { status: 400 });
        }

        // Extract client info for IP rate limiting and Facebook CAPI
        const userAgent = request.headers.get('user-agent') || '';
        const forwarded = request.headers.get('x-forwarded-for') || '';
        const clientIp = (forwarded.split(',')[0] || request.headers.get('x-real-ip') || '').trim();
        const isLocal = !clientIp || clientIp === '::1' || clientIp === '127.0.0.1' || clientIp === 'localhost' || clientIp.startsWith('192.168.') || clientIp.startsWith('10.');

        // Anti-Spam: 1. IP Rate Limiting (Hard Limit) - Max 15 orders per IP per hour for shared mobile networks (CGNAT)
        if (!isLocal) {
            const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
            const recentOrdersFromIp = await Order.countDocuments({
                clientIp,
                createdAt: { $gte: oneHourAgo }
            });

            if (recentOrdersFromIp >= 15) {
                return NextResponse.json(
                    { error: 'Terlalu banyak pesanan dalam waktu singkat. Silakan coba lagi beberapa saat lagi.' },
                    { status: 429 }
                );
            }
        }

        // Anti-Spam: 2. Pending Order Restriction (Soft Limit) - Max 5 pending orders per email/phone
        const normalizedEmail = email.trim().toLowerCase();
        const normalizedPhone = phone.trim();
        const pendingOrdersCount = await Order.countDocuments({
            $or: [{ email: normalizedEmail }, { phone: normalizedPhone }],
            status: 'pending'
        });

        if (pendingOrdersCount >= 5) {
            return NextResponse.json(
                { error: 'Kamu memiliki pesanan yang belum diselesaikan. Silakan cek email kamu atau selesaikan pembayaran sebelumnya.' },
                { status: 400 }
            );
        }

        const bank = await BankAccount.findById(bankId);
        if (!bank || !bank.isActive) {
            return NextResponse.json({ error: 'Bank tidak ditemukan atau sedang tidak aktif' }, { status: 400 });
        }

        // Batch load all needed settings in ONE query
        const settingsArr = await Settings.find({
            key: { $in: ['hargaPromo', 'namaKelas', 'seatTersisa', 'telegramBotToken', 'telegramChatId', 'telegramBotToken2', 'telegramChatId2'] }
        }).lean();
        const settingsMap = {};
        settingsArr.forEach(s => { settingsMap[s.key] = s.value; });

        // Use customAmount if provided (e.g. Zoom class at Rp 300.000), else fallback to settings
        const baseAmount = (customAmount && Number(customAmount) > 0)
            ? Number(customAmount)
            : (settingsMap['hargaPromo'] ? Number(settingsMap['hargaPromo']) : 149000);
        const uniqueCode = generateUniqueCode();
        const totalAmount = baseAmount + uniqueCode;

        // Extract _fbp and _fbc cookies
        const cookieStore = cookies();
        const fbp = cookieStore.get('_fbp')?.value || '';
        const fbc = cookieStore.get('_fbc')?.value || '';

        const finalProductName = productName || settingsMap['namaKelas'] || 'Kelas Dunia Konten Batch 6';

        const order = await Order.create({
            name: name.trim(),
            email: normalizedEmail,
            phone: normalizedPhone,
            productName: finalProductName,
            amount: baseAmount,
            uniqueCode,
            totalAmount,
            bankId: bank._id,
            bankName: bank.bankName,
            bankNumber: bank.accountNumber,
            bankHolder: bank.accountHolder,
            clientIp,
            userAgent,
            fbp,
            fbc,
            source: source || 'organic',
        });

        // Send Pending Payment Email (async)
        sendPendingPaymentEmail({ order }).catch(err => console.error('[Pending Email Error]', err));

        // Auto-decrement seatTersisa (floor at 0)
        try {
            const current = parseInt(settingsMap['seatTersisa'] || '0', 10);
            if (current > 0) {
                await Settings.updateOne(
                    { key: 'seatTersisa' },
                    { $set: { value: String(current - 1) } },
                    { upsert: true }
                );
            }
        } catch (err) {
            console.error('[Seat Decrement Error]', err);
        }

        // Telegram Notification for New Order
        try {
            const botToken = settingsMap['telegramBotToken'];
            const chatId = settingsMap['telegramChatId'];
            const botToken2 = settingsMap['telegramBotToken2'];
            const chatId2 = settingsMap['telegramChatId2'];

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
                `🔔 *ORDER BARU MASUK!*`,
                `━━━━━━━━━━━━━━━━━━━━`,
                ``,
                `👤 *Nama:* ${order.name}`,
                `📧 *Email:* ${order.email}`,
                `📱 *WhatsApp:* ${order.phone}`,
                `📣 *Sumber:* ${sourceLabel}`,
                ``,
                `🏦 *Bank Tujuan:* ${order.bankName}`,
                `💳 *No. Rek:* \`${order.bankNumber}\``,
                `🏷️ *a.n:* ${order.bankHolder}`,
                ``,
                `💰 *Total Tagihan:*`,
                `┗ \`Rp ${order.totalAmount.toLocaleString('id-ID')}\` _(kode unik: +${order.uniqueCode})_`,
                ``,
                `━━━━━━━━━━━━━━━━━━━━`,
                `🆔 \`${order._id}\``,
                `🕐 ${now} WITA`,
                ``,
                `⏳ _Menunggu konfirmasi pembayaran..._`,
            ].join('\n');

            const sendTelegramMsg = (token, id) => fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ chat_id: id, text, parse_mode: 'Markdown' }),
            });

            const telegramJobs = [];
            if (botToken && chatId) telegramJobs.push(sendTelegramMsg(botToken, chatId));
            if (botToken2 && chatId2) telegramJobs.push(sendTelegramMsg(botToken2, chatId2));
            await Promise.allSettled(telegramJobs);
        } catch (err) {
            console.error('[Telegram Logic Error]', err);
        }

        return NextResponse.json({ success: true, orderId: order._id, totalAmount, uniqueCode });
    } catch (err) {
        console.error(err);
        return NextResponse.json({ error: 'Server error' }, { status: 500 });
    }
}

export async function GET(request) {
    try {
        const cookieStore = cookies();
        const token = getTokenFromCookies(cookieStore);
        if (!verifyToken(token)) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        await dbConnect();
        const { searchParams } = new URL(request.url);
        const status = searchParams.get('status');
        const q = searchParams.get('q') || '';
        const page = parseInt(searchParams.get('page') || '1');
        const limit = parseInt(searchParams.get('limit') || '20');

        const filter = {};
        if (status && status !== 'all') filter.status = status;
        if (q.trim()) {
            const regex = new RegExp(q.trim(), 'i');
            filter.$or = [
                { name: regex },
                { email: regex },
                { phone: regex },
            ];
        }

        const total = await Order.countDocuments(filter);
        const orders = await Order.find(filter)
            .sort({ createdAt: -1 })
            .skip((page - 1) * limit)
            .limit(limit)
            .lean();

        return NextResponse.json({ orders, total, page, limit });
    } catch (err) {
        console.error(err);
        return NextResponse.json({ error: 'Server error' }, { status: 500 });
    }
}
