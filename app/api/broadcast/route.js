import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Order from '@/lib/models/Order';
import { sendEmail } from '@/lib/sendEmail';
import { verifyToken, getTokenFromCookies } from '@/lib/auth';
import { cookies } from 'next/headers';

export const dynamic = 'force-dynamic';

export async function POST(request) {
    try {
        const cookieStore = cookies();
        if (!verifyToken(getTokenFromCookies(cookieStore))) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        await dbConnect();
        const body = await request.json();
        const { subject, html, targets } = body;
        // targets: 'approved' | 'pending' | 'all'

        if (!subject || !html || !targets) {
            return NextResponse.json({ error: 'subject, html, dan targets wajib diisi' }, { status: 400 });
        }

        // Build filter
        const filter = {};
        if (targets === 'approved') filter.status = 'approved';
        else if (targets === 'pending') filter.status = 'pending';
        // 'all' = no filter (but exclude rejected to avoid sending to rejected users)
        else if (targets === 'all') filter.status = { $in: ['approved', 'pending'] };

        const orders = await Order.find(filter).select('name email status').lean();

        if (orders.length === 0) {
            return NextResponse.json({ error: 'Tidak ada penerima yang cocok', sent: 0, failed: 0 });
        }

        // Deduplicate by email (in case same email has multiple orders)
        const seen = new Set();
        const recipients = orders.filter(o => {
            if (seen.has(o.email)) return false;
            seen.add(o.email);
            return true;
        });

        let sent = 0;
        let failed = 0;
        const errors = [];

        // Send emails with small delay between each to avoid SMTP throttling
        for (const recipient of recipients) {
            // Personalize: replace {{name}} and {{email}} placeholders
            const personalizedHtml = html
                .replace(/{{name}}/g, recipient.name)
                .replace(/{{email}}/g, recipient.email);
            const personalizedSubject = subject
                .replace(/{{name}}/g, recipient.name)
                .replace(/{{email}}/g, recipient.email);

            const result = await sendEmail({
                to: recipient.email,
                subject: personalizedSubject,
                html: personalizedHtml,
            });

            if (result.success) {
                sent++;
            } else {
                failed++;
                errors.push({ email: recipient.email, error: result.error });
            }

            // Small delay to avoid SMTP rate limiting
            if (recipients.length > 1) {
                await new Promise(r => setTimeout(r, 300));
            }
        }

        return NextResponse.json({
            success: true,
            total: recipients.length,
            sent,
            failed,
            errors: errors.slice(0, 10), // limit error list
        });
    } catch (err) {
        console.error('[Broadcast API]', err);
        return NextResponse.json({ error: 'Server error: ' + err.message }, { status: 500 });
    }
}

// GET: preview recipients count
export async function GET(request) {
    try {
        const cookieStore = cookies();
        if (!verifyToken(getTokenFromCookies(cookieStore))) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        await dbConnect();
        const { searchParams } = new URL(request.url);
        const targets = searchParams.get('targets') || 'all';

        const filter = {};
        if (targets === 'approved') filter.status = 'approved';
        else if (targets === 'pending') filter.status = 'pending';
        else filter.status = { $in: ['approved', 'pending'] };

        const orders = await Order.find(filter).select('email').lean();
        const uniqueEmails = new Set(orders.map(o => o.email));

        return NextResponse.json({ count: uniqueEmails.size });
    } catch (err) {
        return NextResponse.json({ error: 'Server error' }, { status: 500 });
    }
}
