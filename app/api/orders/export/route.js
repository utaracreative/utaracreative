import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Order from '@/lib/models/Order';
import { verifyToken, getTokenFromCookies } from '@/lib/auth';
import { cookies } from 'next/headers';

export const dynamic = 'force-dynamic';

export async function GET(request) {
    try {
        const cookieStore = cookies();
        if (!verifyToken(getTokenFromCookies(cookieStore))) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        await dbConnect();
        const { searchParams } = new URL(request.url);
        const status = searchParams.get('status');
        const filter = status && status !== 'all' ? { status } : {};

        // Limit export up to 5000 latest orders to prevent Node.js Out of Memory on VPS
        const orders = await Order.find(filter).sort({ createdAt: -1 }).limit(5000).lean();

        // Build CSV
        const header = ['No', 'Nama', 'Email', 'WhatsApp', 'Bank', 'No Rekening', 'a.n', 'Nominal', 'Kode Unik', 'Total Transfer', 'Status', 'Tanggal'].join(',');

        const rows = orders.map((o, i) => [
            i + 1,
            `"${o.name?.replace(/"/g, '""') || ''}"`,
            o.email || '',
            o.phone || '',
            o.bankName || '',
            o.bankNumber || '',
            `"${o.bankHolder?.replace(/"/g, '""') || ''}"`,
            o.amount || 0,
            o.uniqueCode || 0,
            o.totalAmount || 0,
            o.status || '',
            new Date(o.createdAt).toLocaleString('id-ID', { timeZone: 'Asia/Makassar' }),
        ].join(','));

        const csv = [header, ...rows].join('\n');
        const fileName = `orders_${new Date().toISOString().slice(0, 10)}.csv`;

        return new NextResponse(csv, {
            status: 200,
            headers: {
                'Content-Type': 'text/csv; charset=utf-8',
                'Content-Disposition': `attachment; filename="${fileName}"`,
            },
        });
    } catch (err) {
        console.error(err);
        return NextResponse.json({ error: 'Server error' }, { status: 500 });
    }
}
