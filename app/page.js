import Link from 'next/link';
import Image from 'next/image';
import dbConnect from '@/lib/db';
import Settings from '@/lib/models/Settings';
import Order from '@/lib/models/Order';

// Client Components
import HeroSection from '@/components/HeroSection';
import VideoShowcase from '@/components/VideoShowcase';
import TestimonialSlider from '@/components/TestimonialSlider';
import FAQSection from '@/components/FAQSection';
import PricingSection from '@/components/PricingSection';
import SalePopup from '@/components/SalePopup';
import ScrollReveal from '@/components/ScrollReveal';

// ─── Data Constants (statis, dirender di server) ─────────────────────────────

const MODULES = [
    { num: '01', title: 'Blueprint Video AI Jutaan View', desc: 'Formula 3 detik pertama penonton gak skip & tembus jutaan view faceless.', color: 'mc-1', checks: ['Anatomi Hook Viral', 'Struktur Video Faceless', 'Psikologi Algoritma FB'] },
    { num: '02', title: 'Pabrik Script AI Auto-FYP', desc: '1 klik bikin naskah storytelling & fakta unik tanpa pusing mikir ide.', color: 'mc-2', checks: ['Prompt Khusus Storytelling', 'Riset Topik Auto-FYP', 'Anti Kehabisan Ide'] },
    { num: '03', title: 'Visual & Voiceover AI Sinematik', desc: 'Ubah naskah jadi video estetik & voiceover natural full modal HP/Laptop.', color: 'mc-3', checks: ['AI Image & Video Generator', 'Voiceover Natural Alami', 'Editing Kilat Hasil Pro'] },
    { num: '04', title: 'Algoritma FB PRO & Taktik Upload', desc: 'Bocoran jam & teknik upload agar video direkomendasikan FB tanpa iklan.', color: 'mc-4', checks: ['Jam Upload Paling Gurih', 'Trik Rekomendasi FB PRO', 'Repurpose ke TikTok/IG'] },
    { num: '05', title: 'Monetisasi & Multi-Stream Income', desc: 'Panduan lengkap gajian dari FB In-Stream Ads, endorse, hingga jasa konten.', color: 'mc-5', checks: ['Syarat Lolos Monetisasi FB', 'Strategi Endorse Brand', 'Jasa Konten & Produk Digital'] },
    { num: '06', title: 'Setup Pajak & Tarik Dollar ke Bank', desc: 'Panduan tarik saldo dollar langsung ke BCA/Mandiri/BRI tanpa ribet.', color: 'mc-6', checks: ['Setup Pajak W-8BEN Benar', 'Link Payout ke Rekening Lokal', 'Siap Gajian Rutin'] },
];

const MONETIZE_PATHS = [
    { icon: '💰', title: 'FB PRO In-Stream Ads', desc: 'Gajian dollar otomatis dari iklan yang tayang di video kamu setiap bulan.', color: '#1877F2' },
    { icon: '🤝', title: 'Endorse & Brand Deal', desc: 'Dibayar brand untuk promosikan produk lewat konten AI buatanmu.', color: '#ff9f43' },
    { icon: '🎬', title: 'Jasa Pembuatan Konten', desc: 'Buka jasa pembuatan video viral untuk UMKM, toko online, & pebisnis.', color: '#6bcb77' },
    { icon: '📖', title: 'Jual Produk Digital', desc: 'Jual e-book, preset, atau prompt vault tanpa modal stok & pengiriman.', color: '#845ef7' },
    { icon: '🎓', title: 'Kelas & Mentoring', desc: 'Buka sesi mentoring pribadi setelah punya portofolio konten viral.', color: '#ff6b9d' },
    { icon: '🔗', title: 'Affiliate Marketing', desc: 'Rekomendasikan tools AI favoritmu dan nikmati komisi berkala.', color: '#38d9a9' },
];

const CITIES = ['Jakarta', 'Surabaya', 'Bandung', 'Medan', 'Semarang', 'Makassar', 'Palembang', 'Yogyakarta', 'Malang', 'Bali', 'Depok', 'Bekasi', 'Tangerang', 'Bogor'];

const PUBLIC_KEYS = [
    'hargaAsli', 'hargaPromo', 'seatTersisa', 'seatTotal', 'namaKelas', 'badgeText',
    'video1Url', 'video2Url', 'video3Url',
    'video1Thumb', 'video2Thumb', 'video3Thumb',
    'waAdmin'
];

// ─── Server-side data fetching ───────────────────────────────────────────────

async function getPageData() {
    try {
        await dbConnect();
        const [settings, recentOrdersData] = await Promise.all([
            Settings.find({ key: { $in: PUBLIC_KEYS } }).lean(),
            Order.find({ status: 'approved' }).sort({ approvedAt: -1 }).limit(10).select('name approvedAt createdAt').lean()
        ]);

        const map = {};
        settings.forEach(s => { map[s.key] = s.value; });

        const pricing = {
            hargaAsli: map.hargaAsli ? Number(map.hargaAsli) : 597000,
            hargaPromo: map.hargaPromo ? Number(map.hargaPromo) : 149000,
            seatTersisa: map.seatTersisa ? Number(map.seatTersisa) : 24,
            seatTotal: map.seatTotal ? Number(map.seatTotal) : 100,
            namaKelas: map.namaKelas || 'Kelas Dunia Konten Batch 6',
            badgeText: map.badgeText || '🔥 Batch 6 — Kuota Terbatas',
            waAdmin: map.waAdmin || '6281234567890',
        };

        const customVideos = [map.video1Url || '', map.video2Url || '', map.video3Url || ''];
        const customThumbs = [map.video1Thumb || '', map.video2Thumb || '', map.video3Thumb || ''];

        const recentOrders = recentOrdersData.map((order, i) => {
            const parts = order.name.trim().split(' ');
            let displayName = parts[0];
            if (parts.length > 1) displayName += ' ' + parts[1].charAt(0).toUpperCase() + '.';
            return { name: displayName, city: CITIES[i % CITIES.length] };
        });

        return { pricing, customVideos, customThumbs, recentOrders };
    } catch (err) {
        console.error('[HomePage] Failed to fetch page data:', err?.message);
        return {
            pricing: {
                hargaAsli: 597000, hargaPromo: 149000, seatTersisa: 24, seatTotal: 100,
                namaKelas: 'Kelas Dunia Konten Batch 6', badgeText: '🔥 Batch 6 — Kuota Terbatas',
                waAdmin: '6281234567890',
            },
            customVideos: ['', '', ''],
            customThumbs: ['', '', ''],
            recentOrders: [],
        };
    }
}

// ─── Helper ──────────────────────────────────────────────────────────────────

const fmtRp = n => 'Rp ' + Number(n).toLocaleString('id-ID');

// ─── Page Component (Server Component) ──────────────────────────────────────

export const dynamic = 'force-dynamic';

export default async function HomePage() {
    const { pricing, customVideos, customThumbs, recentOrders } = await getPageData();

    return (
        <>
            {/* HERO (Client — butuh UTM detection & stats counter) */}
            <HeroSection pricing={pricing} />

            {/* SOCIAL PROOF STRIP (Server — murni statis) */}
            <div className="social-proof-strip">
                <div className="sp-strip-inner">
                    {['🔥 Batch 6 Dibuka!', '⭐ 1.200+ Member Aktif', '💰 100M+ Total Views', '🎯 Rating 4.9/5', '👑 Grup VIP Lifetime', '🚀 Update Modul 2026', '🤝 FB PRO · Endorse · Jasa Konten', '🔥 Batch 6 Dibuka!', '⭐ 1.200+ Member Aktif', '💰 100M+ Total Views', '🎯 Rating 4.9/5', '👑 Grup VIP Lifetime', '🚀 Update Modul 2026', '🤝 FB PRO · Endorse · Jasa Konten'].map((t, i) => (
                        <span key={i} className="sp-item">{t}</span>
                    ))}
                </div>
            </div>

            <div className="divider" />

            {/* PROBLEM (Server — murni statis, dibungkus ScrollReveal) */}
            <ScrollReveal style={{ textAlign: 'center' }}>
                <div className="section-tag">Kenali Masalahnya</div>
                <h2 className="section-title">Sudah Usaha Bikin Konten,<br />Tapi Hasilnya Masih Nol?</h2>
                <p className="section-sub" style={{ margin: '0 auto 12px' }}>Pernah ngalamin salah satu kendala di bawah ini?</p>
                <div className="problems-grid">
                    {[
                        { title: '😩 View Mentok 200-an', desc: 'Upload tiap hari, ikut tren, tapi video tetap sepi dan gak ada yang nonton.' },
                        { title: '⏳ Bikin Konten Seharian', desc: 'Nulis script, cari bahan, edit berjam-jam — tenaga habis tapi hasilnya nihil.' },
                        { title: '🤦 Bingung Mau Posting Apa', desc: 'Scroll medsos berjam-jam cari ide, akhirnya malah gak jadi posting sama sekali.' },
                        { title: '💸 Follower Ada, Uang Nol', desc: 'Punya ribuan follower tapi bingung cara monetisasi & cairkan dollar ke rekening.' },
                    ].map(p => (
                        <div key={p.title} className="problem-card clay-card">
                            <div className="problem-title">{p.title}</div>
                            <div className="problem-desc">{p.desc}</div>
                        </div>
                    ))}
                </div>
                <div className="agitate-box">
                    <p className="agitate-title">
                        Stop buang waktu bikin konten tanpa formula yang jelas.
                    </p>
                    <p className="agitate-desc">
                        Kreator lain sudah gajian <strong>ribuan dollar dari FB PRO</strong> dengan modal HP & AI. Sekarang giliranmu mulai dengan strategi yang tepat — hanya <strong>{fmtRp(pricing.hargaPromo)}</strong>.
                    </p>
                </div>
            </ScrollReveal>

            <div className="divider" />

            {/* VIDEO SHOWCASE (Client — butuh lazy-load iframe & auto-scroll) */}
            <ScrollReveal>
                <VideoShowcase customVideos={customVideos} customThumbs={customThumbs} />
            </ScrollReveal>

            <div className="divider" />

            {/* MODULES (Server — murni statis) */}
            <ScrollReveal id="modules">
                <div className="section-tag">Kurikulum Praktis</div>
                <h2 className="section-title">6 Modul VIDEO Siap Eksekusi<br />Dari Nol Sampai Cuan</h2>
                <p className="section-sub">Format <strong>video modul to-the-point</strong> — fleksibel, bisa diulang kapan saja, dan selalu diupdate gratis.</p>
                <div className="video-module-badge-wrap">
                    <span className="video-module-badge">🎥 Video Modul</span>
                    <span className="video-module-badge">♾️ Akses Lifetime</span>
                    <span className="video-module-badge">🔄 Update Gratis</span>
                    <span className="video-module-badge">📱 Cukup Pakai HP</span>
                </div>
                <div className="modules-grid">
                    {MODULES.map(m => (
                        <div key={m.num} className={`module-card ${m.color}`}>
                            <div className="module-num">{m.num}</div>
                            <div>
                                <div className="module-title">{m.title}</div>
                                <div className="module-desc">{m.desc}</div>
                                <div className="module-checks" style={{ marginTop: 8 }}>
                                    {m.checks.map(c => (
                                        <span key={c} className="module-check">✓ {c}</span>
                                    ))}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </ScrollReveal>

            <div className="divider" />

            {/* WHO IS THIS FOR (Server — murni statis) */}
            <ScrollReveal style={{ textAlign: 'center' }}>
                <div className="section-tag">Untuk Siapa?</div>
                <h2 className="section-title">Kelas Ini Sangat Cocok<br />Buat Kamu Yang...</h2>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 14, marginTop: 28 }}>
                    {[
                        { text: '🔰 Pemula dari nol (tanpa skill editing)' },
                        { text: '📱 Cukup modal HP (tanpa laptop mahal)' },
                        { text: '⏱️ Mau income sampingan dari rumah' },
                        { text: '💵 Ingin gajian dollar rutin dari FB PRO' },
                        { text: '🚀 Kreator yang mau scale cepat pakai AI' },
                        { text: '🏬 UMKM/Pebisnis butuh konten viral cepat' },
                    ].map((item, i) => (
                        <div key={i} className="clay-card who-card">
                            <p className="who-card-text">{item.text}</p>
                        </div>
                    ))}
                </div>
            </ScrollReveal>

            <div className="divider" />

            {/* PRICING + WHAT YOU GET (Client — butuh countdown timer) */}
            <PricingSection pricing={pricing} />

            <div className="divider" />

            {/* VIP GROUP SPOTLIGHT (Server — murni statis) */}
            <ScrollReveal className="vip-section">
                <div className="section-tag" style={{ background: 'rgba(199,125,255,0.15)', border: '1.5px solid rgba(199,125,255,0.4)', color: '#c77dff', display: 'inline-block' }}>Eksklusif Member</div>
                <h2 className="section-title" style={{ color: '#fff', marginTop: 12 }}>Grup VIP Komunitas<br /><span style={{ color: '#c77dff' }}>3.100+ Member Aktif</span></h2>
                
                {/* Photo in the center / top */}
                <div className="vip-photo-wrap">
                    <div className="vip-photo-card">
                        <Image
                            src="/vip-group.png"
                            alt="Grup VIP Komunitas Dunia Konten 3.151 Member"
                            width={280}
                            height={180}
                            style={{ width: '100%', height: 'auto', borderRadius: 14, display: 'block' }}
                            loading="lazy"
                            quality={90}
                        />
                        <div className="vip-photo-badge">
                            🟢 3.151+ Member · 104 Online
                        </div>
                    </div>
                </div>

                <p style={{ color: 'rgba(255,255,255,0.8)', fontSize: '.95rem', lineHeight: 1.65, maxWidth: 640, margin: '0 auto' }}>
                    Akses seumur hidup ke komunitas eksklusif Dunia Konten. Diskusi strategi, update algoritma terbaru, dan tanya jawab langsung bareng mentor.
                </p>

                <div className="vip-features-grid">
                    {['💬 Diskusi Strategi & Ide Konten Tiap Hari', '🔔 Bocoran Update Algoritma FB & Medsos', '🎯 Tanya Jawab Langsung Bareng Mentor', '🤝 Networking 3.100+ Kreator Aktif', '♾️ Akses Seumur Hidup Tanpa Iuran'].map(f => (
                        <div key={f} className="vip-feature-item">{f}</div>
                    ))}
                </div>
            </ScrollReveal>

            <div className="divider" />

            {/* MONETISASI PATHS (Server — murni statis) */}
            <ScrollReveal style={{ textAlign: 'center' }}>
                <div className="section-tag">Jalur Penghasilan</div>
                <h2 className="section-title">6 Cara Hasilkan Uang<br />dari 1 Skill Konten AI</h2>
                <p className="section-sub" style={{ margin: '0 auto 32px' }}>Satu skill untuk membuka banyak keran penghasilan secara bersamaan.</p>
                <div className="monetize-grid">
                    {MONETIZE_PATHS.map(m => (
                        <div key={m.title} className="monetize-card" style={{ '--mc-accent': m.color }}>
                            <div className="monetize-icon">{m.icon}</div>
                            <div className="monetize-title">{m.title}</div>
                            <div className="monetize-desc">{m.desc}</div>
                        </div>
                    ))}
                </div>
            </ScrollReveal>

            <div className="divider" />

            {/* EARNINGS PROOF (Server — murni statis) */}
            <ScrollReveal style={{ textAlign: 'center' }}>
                <div className="section-tag">Bukti Nyata</div>
                <h2 className="section-title">Ini Dollar yang<br />Masuk ke Rekening Kami</h2>
                <p className="section-sub" style={{ maxWidth: 480, margin: '0 auto 36px' }}>
                    Bukan janji. Bukan CGI. Ini screenshot langsung dari dashboard <strong>FB PRO</strong> kami.
                </p>

                <div className="proof-card">
                    <div className="proof-img-wrap">
                        <Image
                            src="/earnings-proof.jpg"
                            alt="Bukti penghasilan FB PRO US$8.359 dalam 28 hari"
                            width={420}
                            height={520}
                            style={{ width: '100%', height: 'auto', borderRadius: 16, display: 'block' }}
                            loading="lazy"
                            quality={85}
                        />
                    </div>
                    <div className="proof-stats">
                        <div className="proof-stat-item">
                            <div className="proof-stat-val">US$8.359</div>
                            <div className="proof-stat-label">28 hari terakhir</div>
                        </div>
                        <div className="proof-stat-div" />
                        <div className="proof-stat-item">
                            <div className="proof-stat-val">↑42%</div>
                            <div className="proof-stat-label">dari bulan lalu</div>
                        </div>
                        <div className="proof-stat-div" />
                        <div className="proof-stat-item">
                            <div className="proof-stat-val">Reels</div>
                            <div className="proof-stat-label">US$4.942 sumber terbesar</div>
                        </div>
                    </div>
                    <div className="proof-badge">✅ Screenshot Asli · Tidak Diedit</div>
                </div>
            </ScrollReveal>

            <div className="divider" />

            {/* TESTIMONIALS (Client — butuh auto-scroll carousel) */}
            <ScrollReveal>
                <TestimonialSlider />
            </ScrollReveal>

            <div className="divider" />

            {/* INSTRUCTOR (Server — murni statis) */}
            <ScrollReveal style={{ textAlign: 'center' }}>
                <div className="section-tag">Tentang Mentor</div>
                <h2 className="section-title">Belajar Langsung dari<br />Praktisi yang Sudah Terbukti</h2>
                <div className="instructor-card">
                    <h3 className="instructor-title">Tim UtaraCreative</h3>
                    <p className="instructor-subtitle">AI Content Strategist & FB PRO Specialist</p>
                    <p className="instructor-bio">
                        Membimbing <strong>1.200+ kreator</strong> dari nol hingga gajian dollar pertama dengan total <strong>100M+ views</strong> dari konten AI faceless.
                    </p>
                    <div className="instructor-stats">
                        {[['100M+', 'Total Views'], ['1.200+', 'Alumni Member'], ['$50K+', 'Total Earning Alumni']].map(([n, l]) => (
                            <div key={l} className="instructor-stat">
                                <div className="instructor-stat-num">{n}</div>
                                <div className="instructor-stat-label">{l}</div>
                            </div>
                        ))}
                    </div>
                    <div className="instructor-badges">
                        {['FB PRO Verified', '100M+ Views', 'Top AI Creator'].map(b => (
                            <span key={b} className="instructor-badge">{b}</span>
                        ))}
                    </div>
                </div>
            </ScrollReveal>

            <div className="divider" />

            {/* INSTAGRAM SOCIAL PROOF CTA (Server — murni statis) */}
            <ScrollReveal className="ig-cta-section">
                <div className="ig-cta-inner">
                    <div className="ig-cta-icon">📸</div>
                    <h3 className="ig-cta-title">Lihat Ratusan Bukti Nyata<br />di Instagram</h3>
                    <p className="ig-cta-sub">Testimonial asli, screenshot jutaan views, dan bukti transfer dollar dari para alumni bisa kamu cek langsung.</p>
                    <div className="ig-cta-hashtag">#duniakontenmember</div>
                    <p style={{ fontSize: '.83rem', color: 'rgba(255,255,255,0.65)', marginTop: 10 }}>Ketik hashtag di atas di kolom pencarian Instagram 👆</p>
                </div>
            </ScrollReveal>

            <div className="divider" />

            {/* FAQ (Client — butuh accordion state) */}
            <ScrollReveal>
                <FAQSection />
            </ScrollReveal>

            {/* FINAL CTA (Server — murni statis kecuali pricing data dari server) */}
            <ScrollReveal className="final-cta">
                <div className="final-cta-particles"></div>
                <h2>Batch 6 Kuota Terbatas.<br />Amankan Slot Kamu Sekarang!</h2>
                <p>Tersisa <strong>{pricing.seatTersisa} dari {pricing.seatTotal} seat</strong>. Setelah kuota penuh, harga kembali normal {fmtRp(pricing.hargaAsli)}. Ambil kesempatan promo hari ini hanya {fmtRp(pricing.hargaPromo)}.</p>
                <Link prefetch={false}
                    href="/checkout"
                    className="btn-clay btn-primary btn-pulse"
                    style={{ display: 'inline-flex', fontSize: '1.08rem', padding: '18px 42px' }}>
                    ⚡ Ya, Saya Mau Join Batch 6 Sekarang →
                </Link>
                <p style={{ marginTop: 16, fontSize: '.82rem', color: '#aaaacc' }}>
                    Garansi Uang Kembali &nbsp;·&nbsp; Pembayaran 100% Aman &nbsp;·&nbsp; Akses Lifetime
                </p>
            </ScrollReveal>

            {/* FOOTER (Server — murni statis) */}
            <footer className="footer-pro">
                <div className="footer-pro-inner">
                    <div className="footer-col footer-col-brand">
                        <div className="footer-logo">⚡ UtaraCreative</div>
                        <p className="footer-tagline">Platform pembelajaran konten AI terpercaya. Bantu kreator Indonesia hasilkan jutaan view dan monetisasi di FB PRO.</p>
                        <div className="footer-badges">
                            <span className="footer-badge">500+ Alumni</span>
                            <span className="footer-badge">4.9 Rating</span>
                            <span className="footer-badge">Bergaransi</span>
                        </div>
                    </div>
                    <div className="footer-col">
                        <div className="footer-col-title">Navigasi</div>
                        <a href="#" className="footer-link">Beranda</a>
                        <a href="#modules" className="footer-link">Kurikulum</a>
                        <a href="#pricing" className="footer-link">Harga</a>
                        <a href="#pricing" className="footer-link">Daftar Sekarang</a>
                    </div>
                    <div className="footer-col">
                        <div className="footer-col-title">Dukungan</div>
                        <span className="footer-link-plain">Garansi Uang Kembali (S&K Berlaku)</span>
                        <span className="footer-link-plain">Pembayaran 100% Aman</span>
                        <span className="footer-link-plain">Akses Seumur Hidup</span>
                        <span className="footer-link-plain">Update Materi Gratis</span>
                    </div>
                </div>
                <div className="footer-bottom">
                    <span>© {new Date().getFullYear()} UtaraCreative. Hak Cipta Dilindungi.</span>
                    <span className="footer-divider-dot">·</span>
                    <Link href="/privacy" style={{ color: 'inherit', textDecoration: 'none' }}>Kebijakan Privasi</Link>
                </div>
            </footer>

            {/* SALE POPUP (Client — terisolasi) */}
            <SalePopup initialPopups={recentOrders} />
        </>
    );
}
