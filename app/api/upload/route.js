import { NextResponse } from 'next/server';
import sharp from 'sharp';
import path from 'path';
import fs from 'fs/promises';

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

        // Compress and convert to webp using sharp with more aggressive settings
        const compressedBuffer = await sharp(buffer)
            .resize({ width: 500, withoutEnlargement: true }) // Smaller width for receipts
            .webp({ quality: 40, effort: 6 }) // Lower quality and max compression effort
            .toBuffer();

        // With quality 40, max width 500px, and max effort, webp usually hits ~10-30kb.

        const fileName = `proof-${Date.now()}-${Math.floor(Math.random() * 1000)}.webp`;
        const uploadDir = path.join(process.cwd(), 'public', 'uploads');

        // Ensure directory exists
        try {
            await fs.access(uploadDir);
        } catch {
            await fs.mkdir(uploadDir, { recursive: true });
        }

        const filePath = path.join(uploadDir, fileName);
        await fs.writeFile(filePath, compressedBuffer);

        const fileUrl = `/uploads/${fileName}`;

        return NextResponse.json({ success: true, url: fileUrl });
    } catch (err) {
        console.error('[Upload API]', err);
        return NextResponse.json({ error: 'Gagal mengunggah file' }, { status: 500 });
    }
}
