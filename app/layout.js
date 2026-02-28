import './globals.css';
import MetaPixel from '@/components/MetaPixel';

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
    },
};

export default function RootLayout({ children }) {
    return (
        <html lang="id">
            <head>
                <link rel="preconnect" href="https://fonts.googleapis.com" />
                <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
                <link
                    href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:ital,wght@0,400;0,500;0,600;0,700;0,800;1,400&family=Nunito:wght@400;600;700;800;900&display=swap"
                    rel="stylesheet"
                />
            </head>
            <body>
                <MetaPixel />
                {children}
            </body>
        </html>
    );
}
