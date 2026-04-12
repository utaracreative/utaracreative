import { Plus_Jakarta_Sans, Nunito } from 'next/font/google';
import './globals.css';
import MetaPixel from '@/components/MetaPixel';
import { unstable_cache } from 'next/cache';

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

// Resource hints for external CDNs
export const viewport = {
    width: 'device-width',
    initialScale: 1,
};


// Cache pixelId selama 5 menit — data ini jarang berubah,
// tidak perlu query MongoDB di setiap request halaman.
const getPixelId = unstable_cache(
    async () => {
        try {
            await dbConnect();
            const setting = await Settings.findOne({ key: 'pixelId' }).lean();
            return setting?.value || '';
        } catch {
            return '';
        }
    },
    ['pixel-id'],
    { revalidate: 300 } // 5 menit
);

export default async function RootLayout({ children }) {
    const pixelId = await getPixelId();

    return (
        <html lang="id" className={`${jakarta.variable} ${nunito.variable}`}>
            <head>
                {/* Meta Pixel — inline di <head> agar fire saat HTML diparse,
                    bukan nunggu JS bundle (afterInteractive terlalu lambat utk LP View) */}
                {pixelId && (
                    <>
                        <script
                            dangerouslySetInnerHTML={{
                                __html: `!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${pixelId}');fbq('track','PageView');`
                            }}
                        />
                        <noscript>
                            <img height="1" width="1" style={{display:'none'}}
                                src={`https://www.facebook.com/tr?id=${pixelId}&ev=PageView&noscript=1`}
                                alt=""
                            />
                        </noscript>
                    </>
                )}
            </head>
            <body>
                {/* MetaPixel hanya untuk track SPA navigation (route change) */}
                <MetaPixel pixelId={pixelId} />
                {children}
            </body>
        </html>
    );
}

