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
        const { name, email, phone, bankId } = body;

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
        const st = await Settings.findOne({});
        const baseAmount = st && st.hargaPromo ? Number(st.hargaPromo) : 99000;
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
        });

        // Send Pending Payment Email (async)
        sendPendingPaymentEmail({ order }).catch(err => console.error('[Pending Email Error]', err));

        // Telegram Notification for New Order
        try {
            const [botTokenSetting, chatIdSetting] = await Promise.all([
                Settings.findOne({ key: 'telegramBotToken' }),
                Settings.findOne({ key: 'telegramChatId' })
            ]);

            const botToken = botTokenSetting?.value;
            const chatId = chatIdSetting?.value;

            if (botToken && chatId) {
                const text = `⚠️ *ORDER BARU MASUK (BELUM BAYAR)* ⚠️\n\n` +
                    `👤 *Nama:* ${order.name}\n` +
                    `📧 *Email:* ${order.email}\n` +
                    `📱 *WA:* ${order.phone}\n` +
                    `🏦 *Bank Tujuan:* ${order.bankName}\n` +
                    `💰 *Total Tagihan:* Rp ${order.totalAmount.toLocaleString('id-ID')}\n` +
                    `🆔 *Order ID:* \`${order._id}\``;

                // Await the fetch so Vercel doesn't kill the background process
                await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        chat_id: chatId,
                        text: text,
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
        const page = parseInt(searchParams.get('page') || '1');
        const limit = parseInt(searchParams.get('limit') || '20');

        const filter = status && status !== 'all' ? { status } : {};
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
