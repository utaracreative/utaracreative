'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';

// ─── GANTI TANGGAL DI SINI ────────────────────────────────────────────
const ZOOM_DATE = 'Segera Diumumkan'; // contoh: 'Sabtu, 7 Juni 2025 · Pukul 20.00 WITA'
const ZOOM_PLATFORM = 'Zoom Meeting'; // atau 'Google Meet'
// ─────────────────────────────────────────────────────────────────────

const MATERI = [
    { icon: '🎬', title: 'Workflow Produksi Konten Terbaru', desc: 'Lihat langsung bagaimana tim Dunia Konten memproduksi konten yang jutaan view dari awal sampai upload — tools, alur, dan trik terbaru.', color: 'mc-1' },
    { icon: '🤖', title: 'Tools AI yang Kami Pakai Sekarang', desc: 'Update terbaru tools AI untuk buat script, visual, voiceover, dan editing. Apa yang masih worth it, apa yang sudah diganti, dan apa yang baru kami temukan.', color: 'mc-2' },
    { icon: '📈', title: 'Strategi Algoritma Terkini', desc: 'Perubahan algoritma terbaru di FB, TikTok, dan Instagram — dan bagaimana kami menyesuaikan strategi upload agar tetap viral konsisten.', color: 'mc-3' },
    { icon: '💡', title: 'Riset Topik Auto-Viral', desc: 'Cara kami menemukan topik yang sudah terbukti viral sebelum membuat kontennya. Proses research singkat tapi hasilnya maksimal.', color: 'mc-4' },
    { icon: '💬', title: 'Live Q&A Langsung', desc: 'Sesi tanya jawab langsung di akhir Zoom. Tanya apa saja — strategi, tools, monetisasi, atau problem konten kamu saat ini.', color: 'mc-5' },
];

const BENEFITS = [
    { icon: '🎥', text: 'Rekaman Zoom akses lifetime — tonton ulang kapan saja', color: '#4d96ff' },
    { icon: '👨‍🏫', text: 'Belajar langsung dari kreator yang sudah 100M+ views', color: '#ff9f43' },
    { icon: '💬', text: 'Sesi tanya jawab live, pertanyaan kamu dijawab langsung', color: '#c77dff' },
    { icon: '🔄', text: 'Update strategi & tools terbaru — bukan materi lawas', color: '#6bcb77' },
    { icon: '🤝', text: 'Komunitas sesama kreator yang bisa kamu ajak kolaborasi', color: '#ff6b9d' },
];

const FAQS = [
    { q: 'Apakah ada rekaman jika saya tidak bisa hadir langsung?', a: 'Ya! Semua peserta mendapat akses rekaman Zoom yang bisa ditonton ulang kapan saja setelah sesi selesai. Akses dikirim ke email kamu.' },
    { q: 'Materi ini cocok untuk pemula?', a: 'Cocok untuk semua level — dari yang baru mulai bikin konten hingga yang sudah aktif tapi mau tahu cara terbaru tim Dunia Konten bekerja.' },
    { q: 'Kapan tanggal pastinya?', a: 'Tanggal akan diumumkan segera setelah pendaftaran ditutup. Pastikan email kamu aktif untuk mendapat notifikasi.' },
    { q: 'Bagaimana cara bayar dan dapat aksesnya?', a: 'Klik tombol daftar, isi data, pilih bank transfer. Setelah pembayaran dikonfirmasi (maks. 24 jam), link Zoom & rekaman dikirim ke emailmu.' },
    { q: 'Apakah harga bisa berubah?', a: 'Harga Rp 300.000 adalah harga spesial untuk batch pertama. Harga bisa naik seiring bertambahnya peserta.' },
];

export default function KelasZoomPage() {
    const [openFaq, setOpenFaq] = useState(null);

    // Scroll reveal
    useEffect(() => {
        const els = document.querySelectorAll('.reveal');
        const obs = new IntersectionObserver(entries => {
            entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); });
        }, { threshold: 0.08 });
        els.forEach(el => obs.observe(el));
        return () => obs.disconnect();
    }, []);

    const toggleFaq = i => setOpenFaq(openFaq === i ? null : i);

    return (
        <>
            {/* NAV */}
            <nav style={{ position: 'sticky', top: 0, zIndex: 100, background: 'rgba(253,246,238,.92)', backdropFilter: 'blur(20px)', WebkitBackdropFilter: 'blur(20px)', borderBottom: '1px solid rgba(0,0,0,.08)', padding: '14px 5%', display: 'flex', alignItems: 'center', justifyContent: 'space-between', boxShadow: '0 2px 16px rgba(0,0,0,.04)' }}>
                <Link href="/" className="logo" style={{ fontSize: '1.1rem', textDecoration: 'none' }}>
                    ⚡ UtaraCreative
                </Link>
                <a href="#daftar" style={{ background: 'linear-gradient(135deg, var(--clay-green), #20bf6b)', color: '#fff', fontWeight: 800, fontSize: '.82rem', padding: '8px 20px', borderRadius: 100, textDecoration: 'none', boxShadow: '0 4px 14px rgba(32,191,107,.3)' }}>
                    Daftar Sekarang
                </a>
            </nav>

            {/* HERO */}
            <section className="hero">
                {/* Wool blobs */}
                <div className="wool-blob wool-blob-1" />
                <div className="wool-blob wool-blob-2" />
                <div className="wool-blob wool-blob-3" />



                <h1 className="clay-headline" style={{ position: 'relative', zIndex: 1, lineHeight: 1.15, marginBottom: '20px' }}>
                    Zoom Bareng<br />
                    <span className="text-gradient-primary">Dunia Konten</span>
                </h1>

                <p className="hero-sub" style={{ position: 'relative', zIndex: 1, maxWidth: 540, margin: '0 auto 36px' }}>
                    Belajar langsung cara terbaru tim Dunia Konten membuat konten yang viral — tools, workflow, strategi, dan tanya jawab live.
                </p>

                <div className="hero-btns" style={{ position: 'relative', zIndex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                    <a href="#daftar" className="btn-clay btn-primary btn-pulse">
                        🎥 Saya Mau Ikut Zoom — Rp 300.000
                    </a>
                    <p style={{ marginTop: 14, fontSize: '.78rem', color: 'var(--muted)', fontWeight: 600 }}>Termasuk rekaman lifetime · Pembayaran aman · Akses langsung via email</p>
                </div>

                {/* Stats row */}
                <div style={{ display: 'flex', justifyContent: 'center', gap: 12, flexWrap: 'wrap', marginTop: 52, position: 'relative', zIndex: 1 }}>
                    {[['100M+', 'Total Views Tim DK'], ['1.000+', 'Member Aktif'], ['Live Q&A', 'Tanya Langsung'], ['🎥 Rekaman', 'Akses Lifetime']].map(([n, l]) => (
                        <div key={l} className="clay-card" style={{ padding: '14px 22px', textAlign: 'center', minWidth: 120 }}>
                            <div style={{ fontFamily: 'Nunito, sans-serif', fontWeight: 900, fontSize: '1.25rem', color: 'var(--text)' }}>{n}</div>
                            <div style={{ fontSize: '.72rem', color: 'var(--muted)', marginTop: 3, fontWeight: 700 }}>{l}</div>
                        </div>
                    ))}
                </div>
            </section>

            <div className="divider" />

            {/* MATERI */}
            <section className="reveal" style={{ maxWidth: 1100, margin: '0 auto' }}>
                <div style={{ textAlign: 'center', marginBottom: 48 }}>
                    <div className="section-tag">Yang Akan Dibahas</div>
                    <h2 className="section-title">Isi Materi Zoom</h2>
                    <p className="section-sub">Update terbaru, bukan materi yang sudah basi. Semua yang kami praktikkan sekarang.</p>
                </div>
                
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 16 }}>
                    {MATERI.map((m, i) => (
                        <div key={i} className={`module-card ${m.color}`}>
                            <div className="mod-head" style={{ borderBottom: 'none', paddingBottom: 0, marginBottom: 12 }}>
                                <div className="mod-num" style={{ fontSize: '1.8rem', background: 'none', color: 'inherit' }}>{m.icon}</div>
                                <h3 className="mod-title" style={{ marginTop: 12 }}>{m.title}</h3>
                            </div>
                            <p className="mod-desc">{m.desc}</p>
                        </div>
                    ))}
                </div>
            </section>

            <div className="divider" />

            {/* BENEFITS */}
            <section className="reveal" style={{ maxWidth: 760, margin: '0 auto', textAlign: 'center' }}>
                <div className="section-tag" style={{ background: 'rgba(62,175,84,.12)', color: 'var(--clay-green)' }}>Yang Kamu Dapat</div>
                <h2 className="section-title">Satu Sesi, Banyak Value</h2>
                
                <div className="wyget-grid" style={{ gridTemplateColumns: '1fr', maxWidth: 500, margin: '0 auto' }}>
                    {BENEFITS.map((b, i) => (
                        <div key={i} className="wyget-card" style={{ borderLeft: `6px solid ${b.color}`, textAlign: 'left' }}>
                            <div className="wyget-icon" style={{ background: `linear-gradient(135deg, ${b.color}, #fff)`, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>{b.icon}</div>
                            <h3 className="wyget-title" style={{ fontSize: '.93rem', lineHeight: 1.5, marginBottom: 0 }}>{b.text}</h3>
                        </div>
                    ))}
                </div>
            </section>

            <div className="divider" />

            {/* PRICING */}
            <section id="daftar" className="reveal" style={{ maxWidth: 520, margin: '0 auto', textAlign: 'center' }}>
                <div className="section-tag" style={{ background: 'rgba(255,159,67,.12)', color: 'var(--clay-orange)' }}>Investasi</div>
                <h2 className="section-title">Daftar Sekarang</h2>

                <div className="pricing-box clay-card" style={{ border: '3px solid rgba(255,159,67,.3)', position: 'relative', overflow: 'hidden' }}>
                    <div style={{ position: 'absolute', top: -30, right: -20, fontSize: '6rem', opacity: .06, pointerEvents: 'none' }}>🎥</div>
                    
                    <div className="pricing-badge" style={{ margin: '0 auto 16px' }}>Harga Spesial Batch Pertama</div>
                    
                    <div className="pricing-price">Rp 300.000</div>
                    
                    <div style={{ fontSize: '.82rem', color: 'var(--muted)', marginBottom: 28, marginTop: 6, fontWeight: 600 }}>Termasuk rekaman lifetime · Akses via email</div>

                    <div className="pricing-features" style={{ textAlign: 'left', background: 'rgba(255,255,255,.5)', padding: 20, borderRadius: 16 }}>
                        {['✅ Akses Zoom Meeting Live', '✅ Rekaman Full Session (Lifetime)', '✅ Sesi Live Q&A dengan Tim DK', '✅ Materi & Update Tools Terbaru', '✅ Akses dikirim via Email'].map((item, i) => (
                            <div key={i} className="p-feat">{item}</div>
                        ))}
                    </div>

                    <Link href="/kelaszoomdk/checkout" className="btn-clay btn-primary btn-pulse" style={{ marginTop: 24, width: '100%', display: 'flex', justifyContent: 'center' }}>
                        🎥 Daftar Zoom — Rp 300.000
                    </Link>
                    <p style={{ marginTop: 16, fontSize: '.76rem', color: 'var(--muted)', fontWeight: 600 }}>🔒 Pembayaran aman · Akses langsung setelah konfirmasi</p>
                </div>
            </section>

            <div className="divider" />

            {/* FAQ */}
            <section className="reveal" style={{ maxWidth: 680, margin: '0 auto' }}>
                <div style={{ textAlign: 'center', marginBottom: 40 }}>
                    <h2 className="section-title">Pertanyaan Umum</h2>
                </div>
                <div className="faq-list">
                    {FAQS.map((f, i) => {
                        const isOpen = openFaq === i;
                        return (
                            <div key={i} className={`faq-item ${isOpen ? 'open' : ''}`}>
                                <div className="faq-q" onClick={() => toggleFaq(i)}>
                                    <span>{f.q}</span>
                                    <span className="faq-icon" style={{ transform: isOpen ? 'rotate(45deg)' : 'none', color: isOpen ? 'var(--clay-orange)' : 'var(--muted)' }}>+</span>
                                </div>
                                {isOpen && <div className="faq-a">{f.a}</div>}
                            </div>
                        );
                    })}
                </div>
            </section>

            {/* FINAL CTA */}
            <section className="reveal" style={{ textAlign: 'center', background: 'linear-gradient(180deg, transparent 0%, rgba(255,107,107,.05) 100%)', padding: '80px 5%' }}>
                <h2 className="section-title" style={{ marginBottom: 14 }}>
                    Satu Sesi yang Bisa<br />Update Cara Kamu Buat Konten
                </h2>
                <p className="section-sub" style={{ marginBottom: 32 }}>Setelah sesi ini, kamu tahu persis apa yang tim Dunia Konten lakukan berbeda.</p>
                <Link href="/kelaszoomdk/checkout" className="btn-clay btn-primary btn-pulse" style={{ display: 'inline-flex', padding: '18px 44px' }}>
                    Saya Mau Ikut → Rp 300.000
                </Link>
                <p style={{ marginTop: 14, fontSize: '.76rem', color: 'var(--muted)', fontWeight: 600 }}>Rekaman lifetime · Akses via email · Pembayaran aman</p>
            </section>

            {/* FOOTER */}
            <footer style={{ borderTop: '1px solid rgba(0,0,0,.08)', padding: '32px 5%', textAlign: 'center', background: 'rgba(255,255,255,.5)' }}>
                <p style={{ fontSize: '.8rem', color: 'var(--muted)', fontWeight: 600 }}>
                    © {new Date().getFullYear()} UtaraCreative · <Link href="/privacy" style={{ color: 'var(--muted)' }}>Kebijakan Privasi</Link> · <Link href="/" style={{ color: 'var(--clay-orange)', textDecoration: 'none' }}>Lihat Kelas Lainnya</Link>
                </p>
            </footer>
        </>
    );
}
