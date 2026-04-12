import { NextResponse } from 'next/server';
// Max file size 5MB in bytes
const MAX_FILE_SIZE = 5 * 1024 * 1024;

export async function POST(request) {
    try {
        const formData = await request.formData();
        const file = formData.get('file');

        if (!file) {
            return NextResponse.json({ error: 'Tidak ada file yang diunggah' }, { status: 400 });
        }

        if (file.size > MAX_FILE_SIZE) {
            return NextResponse.json({ error: 'Ukuran file maksimal 5MB' }, { status: 400 });
        }

        const buffer = Buffer.from(await file.arrayBuffer());

        // Tanpa kompresi sharp agar server tidak overload/stuck
        const mimeType = file.type || 'image/jpeg';
        const base64Data = buffer.toString('base64');
        const fileUrl = `data:${mimeType};base64,${base64Data}`;

        return NextResponse.json({ success: true, url: fileUrl });
    } catch (err) {
        console.error('[Upload API]', err);
        return NextResponse.json({ error: 'Gagal mengunggah file' }, { status: 500 });
    }
}
