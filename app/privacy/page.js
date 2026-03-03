import Link from 'next/link';

export const metadata = {
    title: 'Kebijakan Privasi – UtaraCreative',
    description: 'Kebijakan privasi dan perlindungan data pengguna UtaraCreative.',
};

export default function PrivacyPage() {
    const updated = '4 Maret 2026';
    return (
        <div style={{ minHeight: '100vh', background: 'var(--bg)', fontFamily: 'var(--font-jakarta)' }}>
            <nav style={{ position: 'sticky', top: 0, background: 'rgba(253,246,238,.95)', backdropFilter: 'blur(20px)', padding: '14px 5%', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '2px solid rgba(255,159,67,.18)', zIndex: 100, boxShadow: '0 2px 16px rgba(0,0,0,.06)' }}>
                <Link href="/" className="logo" style={{ fontSize: '1.1rem' }}>⚡ UtaraCreative</Link>
                <Link href="/" style={{ fontSize: '.85rem', color: 'var(--muted)', fontWeight: 700, textDecoration: 'none' }}>← Kembali</Link>
            </nav>

            <div style={{ maxWidth: 760, margin: '0 auto', padding: '48px 5% 80px' }}>
                <h1 style={{ fontFamily: 'Nunito, sans-serif', fontWeight: 900, fontSize: '2rem', color: 'var(--text)', marginBottom: 8 }}>
                    Kebijakan Privasi
                </h1>
                <p style={{ color: 'var(--muted)', fontSize: '.88rem', marginBottom: 40 }}>Terakhir diperbarui: {updated}</p>

                {[
                    {
                        title: '1. Informasi yang Kami Kumpulkan',
                        body: 'Ketika Anda melakukan pemesanan, kami mengumpulkan nama lengkap, alamat email aktif, nomor WhatsApp, dan informasi pembayaran (bukti transfer). Data ini digunakan semata-mata untuk memproses pesanan dan mengirimkan akses kelas Anda.'
                    },
                    {
                        title: '2. Penggunaan Data',
                        body: 'Data Anda digunakan untuk: (a) memproses dan mengkonfirmasi pembayaran, (b) mengirimkan akses materi kelas ke email Anda, (c) mengirimkan pengingat pembayaran jika diperlukan, dan (d) keperluan komunikasi terkait layanan kami.'
                    },
                    {
                        title: '3. Keamanan Data',
                        body: 'Kami menggunakan enkripsi SSL/TLS untuk semua transmisi data. Data Anda disimpan di server yang aman dan hanya dapat diakses oleh tim UtaraCreative yang berwenang. Kami tidak menyimpan informasi kartu kredit atau data rekening bank Anda.'
                    },
                    {
                        title: '4. Berbagi Data dengan Pihak Ketiga',
                        body: 'Kami tidak menjual, memperdagangkan, atau membagikan informasi pribadi Anda kepada pihak ketiga. Data Anda hanya digunakan untuk keperluan layanan UtaraCreative. Kami menggunakan Meta Pixel untuk keperluan pengukuran iklan — data ini bersifat anonim dan tidak dapat diidentifikasi secara personal.'
                    },
                    {
                        title: '5. Cookies',
                        body: 'Website kami menggunakan cookies untuk meningkatkan pengalaman pengguna dan keperluan analitik. Anda dapat menonaktifkan cookies melalui pengaturan browser, namun beberapa fitur website mungkin tidak berfungsi optimal.'
                    },
                    {
                        title: '6. Hak Anda',
                        body: 'Anda berhak untuk mengakses, memperbaiki, atau meminta penghapusan data pribadi Anda. Untuk mengajukan permintaan, silakan hubungi kami melalui WhatsApp atau email yang tertera di website.'
                    },
                    {
                        title: '7. Retensi Data',
                        body: 'Kami menyimpan data pembeli selama diperlukan untuk keperluan administrasi dan layanan purna jual. Data yang tidak lagi diperlukan akan dihapus secara berkala.'
                    },
                    {
                        title: '8. Perubahan Kebijakan',
                        body: 'Kami berhak memperbarui kebijakan privasi ini sewaktu-waktu. Perubahan signifikan akan kami informasikan melalui email atau notifikasi di website. Penggunaan layanan kami setelah perubahan berlaku dianggap sebagai persetujuan terhadap kebijakan yang baru.'
                    },
                    {
                        title: '9. Kontak',
                        body: 'Jika Anda memiliki pertanyaan mengenai kebijakan privasi ini, silakan hubungi kami melalui WhatsApp yang tersedia di halaman utama atau email support kami.'
                    },
                ].map((s, i) => (
                    <div key={i} style={{ marginBottom: 32 }}>
                        <h2 style={{ fontFamily: 'Nunito, sans-serif', fontWeight: 800, fontSize: '1.05rem', color: 'var(--text)', marginBottom: 10 }}>{s.title}</h2>
                        <p style={{ color: '#5a5a7a', lineHeight: 1.8, fontSize: '.93rem' }}>{s.body}</p>
                    </div>
                ))}

                <div style={{ borderTop: '2px solid rgba(0,0,0,.06)', paddingTop: 28, marginTop: 8 }}>
                    <p style={{ color: 'var(--muted)', fontSize: '.82rem' }}>
                        © {new Date().getFullYear()} UtaraCreative. Semua hak dilindungi.
                    </p>
                    <Link href="/" style={{ color: 'var(--clay-orange)', fontWeight: 700, fontSize: '.88rem', textDecoration: 'none' }}>← Kembali ke Beranda</Link>
                </div>
            </div>
        </div>
    );
}
