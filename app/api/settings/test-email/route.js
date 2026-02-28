import { NextResponse } from 'next/server';
import nodemailer from 'nodemailer';
import { verifyToken, getTokenFromCookies } from '@/lib/auth';
import { cookies } from 'next/headers';

export async function POST(request) {
    try {
        const cookieStore = await cookies();
        if (!verifyToken(getTokenFromCookies(cookieStore))) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { to, smtpHost, smtpPort, smtpUser, smtpPass, smtpFrom } = await request.json();

        if (!to || !smtpHost || !smtpPort || !smtpUser || !smtpPass) {
            return NextResponse.json({ error: 'Data SMTP tidak lengkap' }, { status: 400 });
        }

        const transporter = nodemailer.createTransport({
            host: smtpHost,
            port: Number(smtpPort),
            secure: Number(smtpPort) === 465,
            auth: {
                user: smtpUser,
                pass: smtpPass,
            },
        });

        const from = smtpFrom || smtpUser;

        const info = await transporter.sendMail({
            from: `"${from}" <${smtpUser}>`,
            to,
            subject: '✅ Testing Konfigurasi SMTP UtaraCreative',
            html: `
                <div style="font-family: sans-serif; padding: 20px; background: #f5f5f5; border-radius: 10px;">
                    <h2 style="color: #4CAF50;">Konfigurasi SMTP Berhasil! 🎉</h2>
                    <p>Halo,</p>
                    <p>Jika kamu menerima email ini, artinya settingan SMTP kamu di panel admin UtaraCreative sudah benar dan berfungsi dengan baik.</p>
                    <p>Email otomatis untuk notifikasi pembelian kelas kini siap dikirim ke customer!</p>
                    <hr style="border: none; border-top: 1px solid #ddd; margin: 20px 0;">
                    <p style="font-size: 12px; color: #888;">Ini adalah pesan otomatis dari sistem UtaraCreative.</p>
                </div>
            `,
        });

        return NextResponse.json({ success: true, messageId: info.messageId });
    } catch (err) {
        console.error('[Test Email Error]', err);
        return NextResponse.json({ error: err.message || 'Gagal mengirim email test' }, { status: 500 });
    }
}
