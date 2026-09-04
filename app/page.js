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
import StickyCTA from '@/components/StickyCTA';

// ─── Data Constants (Statis) ─────────────────────────────────────────────────

const MODULES = [
    { num: '01', title: 'Blueprint Video AI Jutaan View', desc: 'Formula hook 3 detik pertama penonton anti-skip & tembus jutaan view faceless.', color: 'mc-1', checks: ['Anatomi Hook Viral', 'Struktur Video Faceless', 'Psikologi Algoritma'] },
    { num: '02', title: 'Pabrik Script AI Auto-FYP', desc: '1 klik bikin naskah storytelling & fakta unik tanpa pusing mikir ide konten.', color: 'mc-2', checks: ['Prompt Khusus Storytelling', 'Riset Topik Auto-FYP', 'Anti Kehabisan Ide'] },
    { num: '03', title: 'Visual & Voiceover AI Sinematik', desc: 'Ubah naskah jadi video estetik & voiceover natural — full modal HP dari rumah.', color: 'mc-3', checks: ['AI Image & Video Gen', 'Voiceover Natural Alami', 'Editing Kilat Hasil Pro'] },
    { num: '04', title: 'Algoritma FB PRO & Jam Upload', desc: 'Bocoran jam & teknik upload agar video direkomendasikan FB tanpa bayar iklan.', color: 'mc-4', checks: ['Jam Upload Paling Gurih', 'Trik Rekomendasi FB PRO', 'Repurpose ke TikTok/IG'] },
    { num: '05', title: 'Monetisasi & Multi-Stream Income', desc: 'Panduan lengkap gajian dari FB In-Stream Ads, endorse brand, hingga jasa konten.', color: 'mc-5', checks: ['Syarat Lolos Monetisasi FB', 'Strategi Endorse Brand', 'Jasa Konten & Digital'] },
    { num: '06', title: 'Setup Pajak & Tarik Dollar ke Bank', desc: 'Panduan tarik saldo dollar langsung ke BCA/Mandiri/BRI tanpa potongan ribet.', color: 'mc-6', checks: ['Setup Pajak W-8BEN Benar', 'Link Rekening Lokal', 'Siap Gajian Rutin'] },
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
            namaKelas: map.namaKelas || 'Kelas AI Konten Viral + FB PRO',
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
                namaKelas: 'Kelas AI Konten Viral + FB PRO', badgeText: '🔥 Batch 6 — Kuota Terbatas',
                waAdmin: '6281234567890',
            },
            customVideos: ['', '', ''],
            customThumbs: ['', '', ''],
            recentOrders: [],
        };
    }
}

const fmtRp = n => 'Rp ' + Number(n).toLocaleString('id-ID');

export const dynamic = 'force-dynamic';

export default async function HomePage() {
    const { pricing, customVideos, customThumbs, recentOrders } = await getPageData();

    return (
        <>
            {/* 1. HERO SECTION */}
            <HeroSection pricing={pricing} />

            {/* 2. SOCIAL PROOF STRIP */}
            <div className="social-proof-strip">
                <div className="sp-strip-inner">
                    {['🔥 Batch 6 Dibuka!', '⭐ 1.200+ Member Aktif', '💰 100M+ Total Views', '🎯 Rating 4.9/5', '👑 Grup VIP Lifetime', '🚀 Update Modul 2026', '🤝 FB PRO · Endorse · Jasa Konten', '🔥 Batch 6 Dibuka!', '⭐ 1.200+ Member Aktif', '💰 100M+ Total Views', '🎯 Rating 4.9/5', '👑 Grup VIP Lifetime', '🚀 Update Modul 2026', '🤝 FB PRO · Endorse · Jasa Konten'].map((t, i) => (
                        <span key={i} className="sp-item">{t}</span>
                    ))}
                </div>
            </div>

            <div className="divider" />

            {/* 3. HASIL NYATA & BUKTI DOLLAR (Proof Showcase) */}
            <ScrollReveal id="hasil">
                <VideoShowcase customVideos={customVideos} customThumbs={customThumbs} />

                {/* EARNINGS DASHBOARD CARD */}
                <div className="proof-card" style={{ marginTop: '56px' }}>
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
                            <div className="proof-stat-label">Pertumbuhan Bulanan</div>
                        </div>
                        <div className="proof-stat-div" />
                        <div className="proof-stat-item">
                            <div className="proof-stat-val">FB PRO</div>
                            <div className="proof-stat-label">In-Stream & Reels</div>
                        </div>
                    </div>
                    <div className="proof-badge">✅ Screenshot Asli Dashboard FB PRO · Bukan Rekayasa</div>
                </div>
            </ScrollReveal>

            <div className="divider" />

            {/* 4. KENAPA HARUS SEKARANG? (Problem vs Solution) */}
            <ScrollReveal style={{ textAlign: 'center' }}>
                <div className="section-tag">Perbandingan</div>
                <h2 className="section-title">Kenapa Konten AI & FB PRO<br />Adalah Peluang Terbaik Saat Ini?</h2>
                <p className="section-sub" style={{ margin: '0 auto 28px' }}>
                    Tinggalkan cara lama yang membuang waktu dan beralih ke sistem otomatis.
                </p>

                <div className="problems-grid">
                    <div className="problem-card comparison-old">
                        <div className="comparison-badge badge-old">❌ Cara Lama</div>
                        <div className="problem-title">Capek & View Mentok 200</div>
                        <div className="problem-desc">
                            Nulis script berjam-jam, rekam video berkali-kali, edit sampai larut malam tapi video tetap sepi dan gak menghasilkan uang sepeserpun.
                        </div>
                    </div>
                    <div className="problem-card comparison-ai">
                        <div className="comparison-badge badge-new">⚡ Solusi AI</div>
                        <div className="problem-title">1 Klik Video Siap Upload</div>
                        <div className="problem-desc">
                            Prompt AI bikin naskah otomatis, voiceover natural, visual sinematik tanpa perlu rekam wajah. 10 menit selesai 1 video viral.
                        </div>
                    </div>
                    <div className="problem-card comparison-cuan">
                        <div className="comparison-badge badge-cuan">💰 Potensi Penghasilan</div>
                        <div className="problem-title">Gajian Dollar dari FB PRO</div>
                        <div className="problem-desc">
                            Video yang diupload menghasilkan dollar otomatis dari iklan Facebook In-Stream, endorse brand, hingga jasa konten UMKM.
                        </div>
                    </div>
                </div>
            </ScrollReveal>

            <div className="divider" />

            {/* 5. KURIKULUM 6 MODUL VIDEO (To The Point) */}
            <ScrollReveal id="modules">
                <div className="section-tag">Kurikulum Praktis</div>
                <h2 className="section-title">6 Modul Video Siap Eksekusi<br />Dari Nol Sampai Cuan</h2>
                <p className="section-sub">Materi video to-the-point — bisa dipelajari kapan saja dan diakses seumur hidup.</p>
                <div className="video-module-badge-wrap">
                    <span className="video-module-badge">🎥 Video Modul Pendek</span>
                    <span className="video-module-badge">♾️ Akses Seumur Hidup</span>
                    <span className="video-module-badge">🔄 Gratis Update Materi</span>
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

            {/* 6. UNTUK SIAPA? */}
            <ScrollReveal style={{ textAlign: 'center' }}>
                <div className="section-tag">Untuk Siapa?</div>
                <h2 className="section-title">Kelas Ini Sangat Cocok<br />Buat Kamu Yang...</h2>
                <div className="who-grid-compact">
                    {[
                        { icon: '🔰', text: 'Pemula dari Nol', sub: 'Tanpa skill editing atau pengalaman konten' },
                        { icon: '📱', text: 'Hanya Punya HP', sub: 'Bisa dipraktekkan tanpa harus beli laptop mahal' },
                        { icon: '💵', text: 'Mau Income Tambahan', sub: 'Ingin gajian dollar rutin dari FB PRO di rumah' },
                        { icon: '🚀', text: 'Kreator & UMKM', sub: 'Mau scale bisnis & bikin video viral kilat dengan AI' },
                    ].map((item, i) => (
                        <div key={i} className="clay-card who-card-compact">
                            <div className="who-card-icon">{item.icon}</div>
                            <div className="who-card-title">{item.text}</div>
                            <div className="who-card-sub">{item.sub}</div>
                        </div>
                    ))}
                </div>
            </ScrollReveal>

            <div className="divider" />

            {/* 7. KOMUNITAS VIP 3.100+ MEMBER */}
            <ScrollReveal className="vip-section">
                <div className="section-tag" style={{ background: 'rgba(199,125,255,0.15)', border: '1.5px solid rgba(199,125,255,0.4)', color: '#c77dff', display: 'inline-block' }}>Eksklusif Member</div>
                <h2 className="section-title" style={{ color: '#fff', marginTop: 12 }}>Grup VIP Komunitas<br /><span style={{ color: '#c77dff' }}>3.100+ Member Aktif</span></h2>
                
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

                <p style={{ color: 'rgba(255,255,255,0.8)', fontSize: '.95rem', lineHeight: 1.65, maxWidth: 600, margin: '0 auto' }}>
                    Kamu tidak belajar sendirian. Gabung di komunitas eksklusif seumur hidup untuk diskusi strategi, update algoritma terbaru, dan tanya jawab bareng mentor.
                </p>

                <div className="vip-features-grid">
                    {['💬 Diskusi Strategi & Ide Tiap Hari', '🔔 Bocoran Update Algoritma FB', '🎯 Tanya Jawab Bareng Mentor', '♾️ Akses Seumur Hidup'].map(f => (
                        <div key={f} className="vip-feature-item">{f}</div>
                    ))}
                </div>
            </ScrollReveal>

            <div className="divider" />

            {/* 8. PENAWARAN LENGKAP & PRICING (Direct Checkout ATC) */}
            <PricingSection pricing={pricing} />

            <div className="divider" />

            {/* 9. TESTIMONI ALUMNI */}
            <ScrollReveal>
                <TestimonialSlider />
            </ScrollReveal>

            <div className="divider" />

            {/* 10. FAQ (Objection Handling) */}
            <ScrollReveal>
                <FAQSection />
            </ScrollReveal>

            {/* 11. FINAL CTA */}
            <ScrollReveal className="final-cta">
                <div className="final-cta-particles"></div>
                <h2>Batch 6 Kuota Terbatas.<br />Amankan Slot Kamu Sekarang!</h2>
                <p>
                    Tersisa <strong>{pricing.seatTersisa} dari {pricing.seatTotal} slot</strong>. Harga kembali normal {fmtRp(pricing.hargaAsli)} setelah kuota habis. Dapatkan harga promo hanya <strong>{fmtRp(pricing.hargaPromo)}</strong>.
                </p>
                <Link
                    prefetch={false}
                    href="/checkout"
                    className="btn-clay btn-primary btn-pulse"
                    style={{ display: 'inline-flex', fontSize: '1.1rem', padding: '18px 42px' }}
                >
                    ⚡ Ya, Saya Mau Join Batch 6 Sekarang →
                </Link>
                <p style={{ marginTop: 16, fontSize: '.82rem', color: '#aaaacc' }}>
                    Garansi Uang Kembali &nbsp;·&nbsp; Pembayaran 100% Aman &nbsp;·&nbsp; Akses Seumur Hidup
                </p>
            </ScrollReveal>

            {/* 12. FOOTER */}
            <footer className="footer-pro">
                <div className="footer-pro-inner">
                    <div className="footer-col footer-col-brand">
                        <div className="footer-logo">⚡ UtaraCreative</div>
                        <p className="footer-tagline">Platform pembelajaran konten AI terpercaya. Bantu kreator Indonesia hasilkan jutaan view dan monetisasi di FB PRO.</p>
                        <div className="footer-badges">
                            <span className="footer-badge">1.200+ Alumni</span>
                            <span className="footer-badge">4.9/5 Rating</span>
                            <span className="footer-badge">Bergaransi</span>
                        </div>
                    </div>
                    <div className="footer-col">
                        <div className="footer-col-title">Navigasi</div>
                        <a href="#" className="footer-link">Beranda</a>
                        <a href="#hasil" className="footer-link">Hasil & Bukti</a>
                        <a href="#modules" className="footer-link">Kurikulum</a>
                        <Link href="/checkout" className="footer-link">Daftar Sekarang</Link>
                    </div>
                    <div className="footer-col">
                        <div className="footer-col-title">Dukungan</div>
                        <span className="footer-link-plain">Garansi Uang Kembali (S&K)</span>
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

            {/* 13. SALE POPUP (Social Proof Notification) */}
            <SalePopup initialPopups={recentOrders} />

            {/* 14. STICKY MOBILE CTA BAR (Crucial for high ATC conversion!) */}
            <StickyCTA pricing={pricing} />
        </>
    );
}
