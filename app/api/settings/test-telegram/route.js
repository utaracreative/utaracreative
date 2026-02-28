import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Settings from '@/lib/models/Settings';
import { verifyToken, getTokenFromCookies } from '@/lib/auth';
import { cookies } from 'next/headers';

export async function POST(request) {
    try {
        const cookieStore = await cookies();
        if (!verifyToken(getTokenFromCookies(cookieStore))) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        await dbConnect();

        // Use provided token/chatId if testing before saving, otherwise use DB
        const body = await request.json().catch(() => ({}));
        let { telegramBotToken, telegramChatId } = body;

        if (!telegramBotToken || !telegramChatId) {
            const [tokenSetting, chatSetting] = await Promise.all([
                Settings.findOne({ key: 'telegramBotToken' }),
                Settings.findOne({ key: 'telegramChatId' })
            ]);
            telegramBotToken = telegramBotToken || tokenSetting?.value;
            telegramChatId = telegramChatId || chatSetting?.value;
        }

        if (!telegramBotToken || !telegramChatId) {
            return NextResponse.json({ error: 'Token atau Chat ID belum diisi' }, { status: 400 });
        }

        const text = `✅ *TEST NOTIFIKASI BERHASIL* ✅\n\n` +
            `Bot Telegram Anda siap menerima laporan otomatis untuk:\n` +
            `- ⚠️ Pesanan Baru Masuk\n` +
            `- 📎 Bukti Transfer Diupload\n` +
            `- 🎉 Pembayaran Terkonfirmasi Lunas`;

        const res = await fetch(`https://api.telegram.org/bot${telegramBotToken}/sendMessage`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                chat_id: telegramChatId,
                text: text,
                parse_mode: 'Markdown'
            }),
        });

        const data = await res.json();

        if (!res.ok) {
            return NextResponse.json({ error: data.description || 'Gagal mengirim test notifikasi' }, { status: 400 });
        }

        return NextResponse.json({ success: true, message: 'Test notifikasi terkirim' });
    } catch (err) {
        console.error('[Test Telegram API]', err);
        return NextResponse.json({ error: 'Server error saat test notifikasi' }, { status: 500 });
    }
}
