import { Plus_Jakarta_Sans, Nunito } from 'next/font/google';
import './globals.css';
import MetaPixel from '@/components/MetaPixel';
import { memCache } from '@/lib/memCache';

import dbConnect from '@/lib/db';
import Settings from '@/lib/models/Settings';

const jakarta = Plus_Jakarta_Sans({
    subsets: ['latin'],
    display: 'swap',
    variable: '--font-jakarta'
});

const nunito = Nunito({
    subsets: ['latin'],
    display: 'swap',
    variable: '--font-nunito'
});

export const metadata = {
    title: 'UtaraCreative – Kelas AI Konten Viral | Hasilkan Ribuan Dollar dari FB PRO',
    description: 'Kuasai tools AI terbaru untuk bikin konten engaging, viral, dan konsisten. Dari nol sampai jutaan view dan penghasilan dollar pertama kamu.',
    keywords: 'kelas AI, konten viral, FB PRO, facebook monetisasi, AI content creator, menghasilkan uang dari konten',
    openGraph: {
        title: 'UtaraCreative – Kelas AI Konten Viral',
        description: 'Dari nol sampai jutaan view dan penghasilan dollar pertamamu.',
        url: 'https://utaracreative.com',
        siteName: 'UtaraCreative',
        type: 'website',
        images: [
            {
                url: 'https://utaracreative.com/og-image.jpg',
                width: 1200,
                height: 630,
                alt: 'UtaraCreative – Kelas AI Konten Viral & FB PRO',
            },
        ],
    },
    twitter: {
        card: 'summary_large_image',
        title: 'UtaraCreative – Kelas AI Konten Viral',
        description: 'Dari nol sampai jutaan view dan penghasilan dollar pertamamu.',
        images: ['https://utaracreative.com/og-image.jpg'],
    },
};

export const viewport = {
    width: 'device-width',
    initialScale: 1,
};

// Cache pixelId 5 menit di memory — reliable di VPS/Docker standalone.
// Jauh lebih cepat dari query MongoDB di setiap request.
const getPixelId = () => memCache(
    'pixel-id',
    async () => {
        try {
            await dbConnect();
            const setting = await Settings.findOne({ key: 'pixelId' }).lean();
            return setting?.value || '';
        } catch {
            return '';
        }
    },
    300 // 5 menit
);

export default async function RootLayout({ children }) {
    const pixelId = await getPixelId();

    return (
        <html lang="id" className={`${jakarta.variable} ${nunito.variable}`}>
            <body>
                <MetaPixel pixelId={pixelId} />
                {children}
            </body>
        </html>
    );
}
