import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Order from '@/lib/models/Order';
import BankAccount from '@/lib/models/BankAccount';
import { verifyToken, getTokenFromCookies } from '@/lib/auth';
import { cookies } from 'next/headers';
import Settings from '@/lib/models/Settings';
import { sendPendingPaymentEmail } from '@/lib/sendEmail';

function generateUniqueCode() {
    return Math.floor(Math.random() * 899) + 100; // 100-999
}

export async function POST(request) {
    try {
        await dbConnect();
        const body = await request.json();
        const { name, email, phone, bankId, source } = body;

        if (!name || !email || !phone || !bankId) {
            return NextResponse.json({ error: 'Data tidak lengkap' }, { status: 400 });
        }

        // Extract client info for IP rate limiting and Facebook CAPI
        const userAgent = request.headers.get('user-agent') || '';
        const clientIp = request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip') || '';

        // Anti-Spam: 1. IP Rate Limiting (Hard Limit) - Max 3 orders per IP per hour
        const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
        const recentOrdersFromIp = await Order.countDocuments({
            clientIp,
            createdAt: { $gte: oneHourAgo }
        });

        if (recentOrdersFromIp >= 3) {
            return NextResponse.json(
                { error: 'Terlalu banyak pesanan dari perangkat ini. Silakan coba lagi sebentar lagi.' },
                { status: 429 }
            );
        }

        // Anti-Spam: 2. Pending Order Restriction (Soft Limit) - Prevent if a pending order exists for email/phone
        const existingPendingOrder = await Order.findOne({
            $or: [{ email }, { phone }],
            status: 'pending'
        });

        if (existingPendingOrder) {
            return NextResponse.json(
                { error: 'Anda masih memiliki pesanan yang belum dibayar. Silakan selesaikan pembayaran sebelumnya.' },
                { status: 400 }
            );
        }

        const bank = await BankAccount.findById(bankId);
        if (!bank || !bank.isActive) {
            return NextResponse.json({ error: 'Bank tidak ditemukan' }, { status: 400 });
        }

        // Check dynamic price from DB, otherwise default to 99000
        const hargaPromoSetting = await Settings.findOne({ key: 'hargaPromo' });
        const baseAmount = hargaPromoSetting?.value ? Number(hargaPromoSetting.value) : 99000;
        const uniqueCode = generateUniqueCode();
        const totalAmount = baseAmount + uniqueCode;

        // Extract _fbp and _fbc cookies
        const cookieStore = cookies();
        const fbp = cookieStore.get('_fbp')?.value || '';
        const fbc = cookieStore.get('_fbc')?.value || '';

        const order = await Order.create({
            name,
            email,
            phone,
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
            const seatSetting = await Settings.findOne({ key: 'seatTersisa' });
            const current = parseInt(seatSetting?.value || '0', 10);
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
            const [botTokenSetting, chatIdSetting] = await Promise.all([
                Settings.findOne({ key: 'telegramBotToken' }),
                Settings.findOne({ key: 'telegramChatId' })
            ]);

            const botToken = botTokenSetting?.value;
            const chatId = chatIdSetting?.value;

            if (botToken && chatId) {
                const now = new Date().toLocaleString('id-ID', {
                    timeZone: 'Asia/Makassar',
                    day: '2-digit', month: 'short', year: 'numeric',
                    hour: '2-digit', minute: '2-digit'
                });

                const text = [
                    `🔔 *ORDER BARU MASUK!*`,
                    `━━━━━━━━━━━━━━━━━━━━`,
                    ``,
                    `👤 *Nama:* ${order.name}`,
                    `📧 *Email:* ${order.email}`,
                    `📱 *WhatsApp:* ${order.phone}`,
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

                await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        chat_id: chatId,
                        text,
                        parse_mode: 'Markdown'
                    }),
                });
            }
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

        // Background cleanup: remove payment proofs older than 2 hours for approved orders
        try {
            const twoHoursAgo = new Date(Date.now() - 2 * 60 * 60 * 1000);
            Order.updateMany({
                status: 'approved',
                paymentProofUrl: { $ne: '' },
                $or: [
                    { approvedAt: { $lt: twoHoursAgo } },
                    { approvedAt: { $exists: false }, updatedAt: { $lt: twoHoursAgo } }
                ]
            }, { $set: { paymentProofUrl: '' } }).exec().catch(err => {
                console.error('[Bulk Cleanup Error]', err);
            });
        } catch (cleanupErr) {
            console.error('[Bulk Cleanup Error]', cleanupErr);
        }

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
