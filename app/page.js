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
    { num: '01', title: 'Blueprint "Dunia Konten" Jutaan View', desc: 'Bongkar tuntas rahasia di balik akun-akun faceless (tanpa wajah) yang rutin FYP. Bagaimana mereka memancing rasa penasaran dari 3 detik pertama dan tembus jutaan view.', color: 'mc-1', checks: ['Anatomy Video Jutaan View', 'Trik Hook Gaya "Dunia Konten"', 'Psikologi Penonton FB'] },
    { num: '02', title: 'Pabrik Script AI Auto-Viral', desc: 'Stop pusing cari ide! Cukup masukkan 1 kalimat, biarkan AI menyusun naskah lengkap, fakta unik, dan alur storytelling yang bikin penonton tidak bisa berhenti nonton.', color: 'mc-2', checks: ['Prompt Rahasia Storytelling', 'Cari Fakta Unik Auto-Viral', 'Gak Akan Kehabisan Ide'] },
    { num: '03', title: 'Sulap Teks Jadi Video Sinematik AI', desc: 'Step-by-step mengubah naskah AI menjadi visual memukau dan voiceover realistis tanpa perlu rekam suara. Full otomatis menggunakan berbagai tools AI super canggih lewat HP/Laptop kamu.', color: 'mc-3', checks: ['AI Image & Video Generator', 'Voiceover Natural Alami', 'Editing Cepat Tapi Kelas Pro'] },
    { num: '04', title: 'Algoritma FB PRO & Taktik Upload', desc: 'Video bagus percuma kalau salah upload. Pahami bocoran algoritma Facebook PRO terbaru agar videomu terus disebar & direkomendasikan algoritma secara agresif tanpa modal iklan.', color: 'mc-4', checks: ['Jam Upload Paling Efektif', 'Cara Manipulasi Algoritma FB', 'Taktik Repurpose ke TikTok/IG'] },
    { num: '05', title: 'Dollar dari Konten: FB PRO & Lebih', desc: 'Panduan lengkap semua jalur monetisasi: dari In-Stream Ads FB PRO, endorse brand, jasa pembuatan konten, hingga jual produk digital. Ubah skill konten jadi mesin penghasil uang.', color: 'mc-5', checks: ['Syarat Lolos Monetisasi FB PRO', 'Strategi Endorse & Brand Deal', 'Jasa Konten & Produk Digital'] },
    { num: '06', title: 'Setup Bank & Cairkan Ribuan Dollar', desc: 'Banyak yang nyangkut di tahap ini! Modul ini membimbing cara mulus menarik saldo dollar yang terkumpul langsung ke rekening BCA/Mandiri/bank lokal kamu tanpa drama pajak rumit.', color: 'mc-6', checks: ['Setup Pajak W-8BEN Benar', 'Link Payout ke Bank Lokal', 'Siap Gajian Dollar Bulanan'] },
];

const MONETIZE_PATHS = [
    { icon: '💰', title: 'FB PRO In-Stream Ads', desc: 'Monetisasi langsung dari iklan yang tayang di videomu. Jutaan view = ribuan dollar masuk otomatis setiap bulan.', color: '#1877F2' },
    { icon: '🤝', title: 'Endorse & Brand Deal', desc: 'Brand bayar kamu untuk promosikan produk mereka lewat konten AI yang kamu buat. Makin besar reach, makin tinggi bayarannya.', color: '#ff9f43' },
    { icon: '🎬', title: 'Jasa Pembuatan Konten', desc: 'UMKM & bisnis butuh konten viral tapi tidak tahu caranya. Kamu yang punya skill AI konten bisa charge jutaan per project.', color: '#6bcb77' },
    { icon: '📖', title: 'Jual Produk Digital', desc: 'Ubah knowledge-mu jadi e-book, template, atau preset yang bisa dijual berulang kali tanpa modal produksi tambahan.', color: '#845ef7' },
    { icon: '🎓', title: 'Jual Kelas & Mentoring', desc: 'Setelah punya portofolio konten viral, kamu bisa jual kelas atau sesi mentoring pribadi dengan harga premium.', color: '#ff6b9d' },
    { icon: '🔗', title: 'Affiliate Marketing', desc: 'Rekomendasikan tools AI yang kamu pakai dan dapat komisi dari setiap penjualan. Passive income dari konten yang sudah dibuat.', color: '#38d9a9' },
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
            hargaAsli: map.hargaAsli ? Number(map.hargaAsli) : 497000,
            hargaPromo: map.hargaPromo ? Number(map.hargaPromo) : 99000,
            seatTersisa: map.seatTersisa ? Number(map.seatTersisa) : 19,
            seatTotal: map.seatTotal ? Number(map.seatTotal) : 100,
            namaKelas: map.namaKelas || 'Kelas Dunia Konten Batch 5',
            badgeText: map.badgeText || '🔥 Batch 5 — Hemat 80%',
            waAdmin: map.waAdmin || '6281234567890',
        };

        const customVideos = [map.video1Url || '', map.video2Url || '', map.video3Url || ''];
        const customThumbs = [map.video1Thumb || '', map.video2Thumb || '', map.video3Thumb || ''];

        const recentOrders = recentOrdersData.map((order, i) => {
            const parts = order.name.trim().split(' ');
            let displayName = parts[0];
            if (parts.length > 1) displayName += ' ' + parts[1].charAt(0).toUpperCase() + '.';
            return { name: displayName, city: CITIES[i % CITIES.length], timestamp: order.approvedAt || order.createdAt };
        });

        return { pricing, customVideos, customThumbs, recentOrders };
    } catch (err) {
        console.error('[HomePage] Failed to fetch page data:', err?.message);
        return {
            pricing: {
                hargaAsli: 497000, hargaPromo: 99000, seatTersisa: 19, seatTotal: 100,
                namaKelas: 'Kelas Dunia Konten Batch 5', badgeText: '🔥 Batch 5 — Hemat 80%',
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
                    {['🔥 Batch 5 Dibuka!', '⭐ 1.000+ Member Aktif', '💰 100M+ Total View', '📸 Cek Buktinya di Instagram', '#duniakontenmember', '🎯 Rating 4.9/5', '🚀 Video Modul Selalu Update', '👑 Grup VIP Lifetime', '🤝 Endorse · Jasa Konten · FB PRO', '🔥 Batch 5 Dibuka!', '⭐ 1.000+ Member Aktif', '💰 100M+ Total View', '📸 Cek Buktinya di Instagram', '#duniakontenmember', '🎯 Rating 4.9/5', '🚀 Video Modul Selalu Update', '👑 Grup VIP Lifetime', '🤝 Endorse · Jasa Konten · FB PRO'].map((t, i) => (
                        <span key={i} className="sp-item">{t}</span>
                    ))}
                </div>
            </div>

            <div className="divider" />

            {/* PROBLEM (Server — murni statis, dibungkus ScrollReveal) */}
            <ScrollReveal style={{ textAlign: 'center' }}>
                <div className="section-tag">Kenali Masalahnya</div>
                <h2 className="section-title">Kamu Udah Usaha Keras...<br />Tapi Hasilnya Masih Nol?</h2>
                <p className="section-sub" style={{ margin: '0 auto 12px' }}>Kalau kamu pernah ngalamin salah satu ini, kamu di tempat yang tepat.</p>
                <div className="problems-grid">
                    {[
                        { title: '😩 Upload Terus, View Segitu-segitu Aja', desc: 'Rajin posting, ikutin tren, pakai hashtag, tapi viewnya nyangkut di 200-300. Rasanya kayak teriak di ruang kosong.' },
                        { title: '⏳ Satu Konten Makan Seharian', desc: 'Nulis script, cari footage, edit, caption, upload — habis waktu, habis tenaga. Dan hasilnya? Biasa aja. Capek tapi nggak maju.' },
                        { title: '🤦 Buka HP, Nggak Tahu Mau Posting Apa', desc: 'Scroll FYP berjam-jam nyari inspirasi, akhirnya nggak jadi posting. Konsistensi jadi mimpi. Follower nggak tumbuh.' },
                        { title: '💸 Punya Follower Tapi Rekening Kosong', desc: 'Sudah ribuan follower tapi tidak ada yang masuk ke dompet. Orang lain udah narik dollar, kamu masih bingung mulai dari mana.' },
                    ].map(p => (
                        <div key={p.title} className="problem-card clay-card">
                            <div className="problem-title">{p.title}</div>
                            <div className="problem-desc">{p.desc}</div>
                        </div>
                    ))}
                </div>
                <div className="agitate-box">
                    <p style={{ fontFamily: 'Nunito', fontWeight: 800, fontSize: '1.1rem', color: '#7a3800', marginBottom: 8 }}>
                        Setiap hari tanpa strategi yang benar = uang yang kamu tinggalkan di meja.
                    </p>
                    <p style={{ color: '#9a6020', fontSize: '.93rem', lineHeight: 1.65 }}>
                        Kreator lain yang dulu levelnya sama denganmu, sekarang udah narik <strong>ribuan dollar dari FB PRO</strong>, dapat job endorse, dan terima order jasa konten tiap bulan. Bedanya cuma satu: mereka tahu formula yang tepat. Cek sendiri di Instagram: <strong>#duniakontenmember</strong> — dan kamu bisa belajar itu hari ini, hanya <strong>{fmtRp(pricing.hargaPromo)}</strong>.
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
                <div className="section-tag">Kurikulum Lengkap</div>
                <h2 className="section-title">6 Modul VIDEO yang<br />Langsung Bisa Kamu Eksekusi</h2>
                <p className="section-sub">Sistem belajar berbasis <strong>video modul</strong> — fleksibel, bisa diulang kapan saja, dan selalu diperbarui jika ada strategi atau tools baru. Bukan teori kosong.</p>
                <div className="video-module-badge-wrap">
                    <span className="video-module-badge">🎥 Video Modul</span>
                    <span className="video-module-badge">♾️ Akses Lifetime</span>
                    <span className="video-module-badge">🔄 Selalu Update</span>
                    <span className="video-module-badge">📱 Bisa Lewat HP</span>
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
                <h2 className="section-title">Kelas Ini Cocok Banget<br />Buat Kamu Yang...</h2>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 14, marginTop: 32 }}>
                    {[
                        { text: 'Pemula yang belum pernah bikin konten sama sekali' },
                        { text: 'Hanya punya HP, belum punya kamera atau laptop mahal' },
                        { text: 'Sibuk tapi mau hasilkan income tambahan dari konten' },
                        { text: 'Mau monetisasi dan earning dollar dari FB PRO' },
                        { text: 'Udah punya konten tapi mau scale lebih cepat dengan AI' },
                        { text: 'UMKM atau bisnis yang butuh konten marketing murah dan cepat' },
                    ].map((item, i) => (
                        <div key={i} className="clay-card who-card">
                            <p style={{ fontSize: '.88rem', color: '#5a5a7a', lineHeight: 1.65, fontWeight: 500 }}>{item.text}</p>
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
                <div className="vip-inner">
                    <div className="vip-left">
                        <div className="section-tag" style={{ background: 'rgba(199,125,255,0.15)', border: '1.5px solid rgba(199,125,255,0.4)', color: '#c77dff' }}>Eksklusif Member</div>
                        <h2 className="section-title" style={{ color: '#fff' }}>Grup VIP Diskusi<br /><span style={{ color: '#c77dff' }}>Lifetime Access</span></h2>
                        <p style={{ color: 'rgba(255,255,255,0.75)', fontSize: '.97rem', lineHeight: 1.75, marginBottom: 28 }}>
                            Setelah join, kamu langsung masuk ke <strong style={{ color: '#fff' }}>komunitas eksklusif member Dunia Konten</strong>. Bukan grup biasa — aktif setiap hari dengan diskusi strategi, update algoritma terbaru, dan tanya jawab langsung bersama mentor.
                        </p>
                        <div className="vip-features">
                            {['💬 Diskusi Strategi Konten Setiap Hari', '🔔 Update Algoritma & Tools Terbaru', '🎯 Tanya Jawab Langsung dengan Mentor', '🤝 Networking dengan 1.000+ Member Aktif', '♾️ Akses Seumur Hidup, Tidak Ada Biaya Tambahan'].map(f => (
                                <div key={f} className="vip-feature-item">{f}</div>
                            ))}
                        </div>
                    </div>
                    <div className="vip-right">
                        <div className="vip-mockup">
                            <div className="vip-mockup-header">
                                <span className="vip-mockup-dot" style={{ background: '#ff5f57' }} />
                                <span className="vip-mockup-dot" style={{ background: '#febc2e' }} />
                                <span className="vip-mockup-dot" style={{ background: '#28c840' }} />
                                <span style={{ color: 'rgba(255,255,255,0.6)', fontSize: '.75rem', marginLeft: 8 }}>Grup VIP Dunia Konten</span>
                            </div>
                            {[{ from: 'Mentor', msg: 'Update: algoritma FB baru lebih favor video 60 detik ke atas. Coba format ini minggu ini 🚀', time: '09:14', isMe: false }, { from: 'Andi P.', msg: 'Mantap kak! Langsung coba, views naik 3x dalam 2 hari 🔥', time: '09:21', isMe: false }, { from: 'Kamu', msg: 'Gue juga baru upload pake format baru, masih nunggu hasilnya nih', time: '09:35', isMe: true }, { from: 'Mentor', msg: 'Sabar, biasanya algoritma butuh 24-48 jam index. Share hasilnya ya! 💪', time: '09:40', isMe: false }].map((m, i) => (
                                <div key={i} className={`vip-msg ${m.isMe ? 'vip-msg-me' : ''}`}>
                                    {!m.isMe && <div className="vip-msg-from">{m.from}</div>}
                                    <div className="vip-msg-bubble">{m.msg}</div>
                                    <div className="vip-msg-time">{m.time}</div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </ScrollReveal>

            <div className="divider" />

            {/* MONETISASI PATHS (Server — murni statis) */}
            <ScrollReveal style={{ textAlign: 'center' }}>
                <div className="section-tag">Cara Menghasilkan Uang</div>
                <h2 className="section-title">6 Jalur Monetisasi<br />dari Satu Skill Konten AI</h2>
                <p className="section-sub" style={{ margin: '0 auto 36px' }}>Kamu tidak cuma belajar bikin konten — kamu belajar mengubah skill itu menjadi <strong>banyak sumber income</strong> yang bisa jalan bersamaan.</p>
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
                <h2 className="section-title">Belajar Langsung dari<br />Kreator yang Udah Buktiin</h2>
                <div className="instructor-card">
                    <h3 style={{ fontFamily: 'Nunito', fontWeight: 900, fontSize: '1.3rem', marginBottom: 6 }}>Tim UtaraCreative</h3>
                    <p style={{ color: '#c06000', fontWeight: 700, fontSize: '.88rem', marginBottom: 14 }}>AI Content Strategist & FB PRO Specialist</p>
                    <p style={{ color: '#6a6a8a', fontSize: '.92rem', lineHeight: 1.75, maxWidth: 400, margin: '0 auto 20px' }}>
                        Sudah menghasilkan <strong style={{ color: '#1a1a2e' }}>100M+ views</strong> dari konten AI. Membantu <strong style={{ color: '#1a1a2e' }}>500+ alumni</strong> membangun income dari konten dari nol sampai dollar pertama mereka. Spesialisasi di FB PRO monetization dan AI workflow.
                    </p>
                    <div className="instructor-stats">
                        {[['100M+', 'Total Views'], ['500+', 'Alumni'], ['$50K+', 'Revenue Alumni']].map(([n, l]) => (
                            <div key={l} className="instructor-stat">
                                <div className="instructor-stat-num">{n}</div>
                                <div className="instructor-stat-label">{l}</div>
                            </div>
                        ))}
                    </div>
                    <div className="instructor-badges">
                        {['FB PRO Verified', '100M+ Views', 'Top Creator'].map(b => (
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
                    <h3 className="ig-cta-title">Masih Ragu? Lihat Sendiri<br />Buktinya di Instagram</h3>
                    <p className="ig-cta-sub">Lebih dari 1.000 member sudah membuktikan hasilnya. Kamu bisa cek testimonial asli, screenshot view jutaan, dan hasil dollar mereka langsung di Instagram.</p>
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
                <h2>Batch 5 Hampir Penuh.<br />Ambil Seat-mu Sekarang.</h2>
                <p>Tersisa <strong>{pricing.seatTersisa} dari {pricing.seatTotal} seat</strong> di Batch 5. Setelah penuh, harga naik ke {fmtRp(pricing.hargaAsli)}. Mulai perjalananmu hari ini dengan {fmtRp(pricing.hargaPromo)}.</p>
                <Link prefetch={false}
                    href="/checkout"
                    className="btn-clay btn-primary btn-pulse"
                    style={{ display: 'inline-flex', fontSize: '1.1rem', padding: '18px 44px' }}>
                    Ya, Saya Mau Join Sekarang →
                </Link>
                <p style={{ marginTop: 16, fontSize: '.82rem', color: '#aaaacc' }}>
                    Garansi uang kembali (S&K berlaku)&nbsp;·&nbsp; Pembayaran aman &nbsp;·&nbsp; Akses lifetime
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
