'use client';
import Link from 'next/link';
import CountdownTimer from './CountdownTimer';
import ScrollReveal from './ScrollReveal';

const WHAT_YOU_GET = [
    { icon: '🎥', title: 'Video Modul Akses Lifetime', desc: 'Materi video praktis yang selalu diperbarui jika ada tools atau algoritma baru.', val: 'Rp 497.000', color: '#4d96ff', badge: 'UPDATE GRATIS' },
    { icon: '📖', title: 'E-Book Strategi Viral & Monetisasi', desc: 'Panduan lengkap bangun personal brand & raup cuan dari konten secara konsisten.', val: 'Rp 197.000', color: '#ff9f43', badge: 'BONUS #1' },
    { icon: '👑', title: 'Grup VIP Diskusi & Tanya Jawab', desc: 'Komunitas eksklusif & sesi mentoring langsung bareng mentor seumur hidup.', val: 'Rp 300.000', color: '#c77dff', badge: 'VIP LIFETIME' },
    { icon: '📋', title: 'AI Prompt Vault 500+', desc: '500+ template prompt teruji untuk hasilkan naskah viral dalam hitungan detik.', val: 'Rp 197.000', color: '#6bcb77', badge: 'BONUS #2' },
    { icon: '🎬', title: 'Viral Video Blueprint', desc: 'Template struktur hook & script yang terbukti tembus jutaan view faceless.', val: 'Rp 150.000', color: '#ff6b9d', badge: 'BONUS #3' },
    { icon: '💰', title: 'FB PRO Monetization Playbook', desc: 'Peta jalan setup pajak W-8BEN hingga dollar landing di rekening bank lokal.', val: 'Rp 127.000', color: '#38d9a9', badge: 'BONUS #4' },
];

/**
 * Komponen section pricing yang berisi countdown timer, kartu harga,
 * dan tombol CTA daftar.
 * Client component karena memerlukan countdown timer + data pricing dinamis.
 */
export default function PricingSection({ pricing }) {
    const fmtRp = n => 'Rp ' + Number(n).toLocaleString('id-ID');

    return (
        <>
            {/* WHAT YOU GET */}
            <ScrollReveal>
                <div className="section-tag">Yang Kamu Dapat</div>
                <h2 className="section-title">Semua yang Kamu Butuhkan<br />Bayar Sekali — Akses Selamanya</h2>
                <p className="section-sub">Total nilai fasilitas lebih dari <strong style={{ color: '#ff9f43' }}>Rp 1.468.000</strong>. Semua kamu dapatkan hanya dengan <strong style={{ color: '#00f5a0', fontWeight: 900 }}>{fmtRp(pricing.hargaPromo)}</strong>.</p>
                <div className="wyg-grid">
                    {WHAT_YOU_GET.map(w => (
                        <div key={w.title} className="wyg-card" style={{ '--wyg-color': w.color }}>
                            <div className="wyg-badge">{w.badge}</div>
                            <div className="wyg-icon">{w.icon}</div>
                            <div className="wyg-title">{w.title}</div>
                            <div className="wyg-desc">{w.desc}</div>
                            <div className="wyg-val">
                                <span style={{ textDecoration: 'line-through', opacity: 0.6, marginRight: 6, fontSize: '.78rem' }}>Senilai {w.val}</span>
                                <span style={{ color: '#00f5a0', fontWeight: 900 }}>GRATIS</span>
                            </div>
                        </div>
                    ))}
                </div>
            </ScrollReveal>

            <div className="divider" />

            {/* PRICING */}
            <ScrollReveal id="pricing" style={{ textAlign: 'center' }}>
                <div className="section-tag">Investasi</div>
                <h2 className="section-title">Harga Spesial Batch 6 → Buka Kran<br />Penghasilan Dollar</h2>
                <p className="section-sub" style={{ margin: '0 auto 32px' }}>Harga promo Batch 6 hanya <strong>{fmtRp(pricing.hargaPromo)}</strong> — kembali normal {fmtRp(pricing.hargaAsli)} setelah kuota habis.</p>

                <CountdownTimer />

                <div className="pricing-wrap">
                    <div className="pricing-card">
                        <div className="pricing-shine" />
                        <div className="pricing-badge">{pricing.badgeText}</div>
                        <div className="pricing-name">{pricing.namaKelas}</div>
                        <div className="pricing-old">{fmtRp(pricing.hargaAsli)}</div>
                        <div className="pricing-price">{fmtRp(pricing.hargaPromo)}</div>
                        <div className="pricing-period">Sekali Bayar · Akses Seumur Hidup + Semua Bonus</div>

                        {/* Seats Progress */}
                        <div className="seats-bar-wrap">
                            <div className="seats-label">Tersisa <strong className="text-highlight-seat">{pricing.seatTersisa} dari {pricing.seatTotal}</strong> seat (Batch 6)</div>
                            <div className="seats-bar"><div className="seats-fill" style={{ width: `${Math.round((1 - pricing.seatTersisa / pricing.seatTotal) * 100)}%` }} /></div>
                        </div>

                        <ul className="pricing-list">
                            {[
                                '6 Modul Video Konten AI (Akses Lifetime + Update Gratis)',
                                'Panduan Step-by-Step dari Nol Sampai Gajian Dollar',
                                'Akses Seumur Hidup — Tanpa Biaya Berlangganan',
                                'E-Book Strategi Viral & Personal Brand (Bonus #1)',
                                'AI Prompt Vault 500+ Siap Pakai (Bonus #2)',
                                'Viral Video Blueprint Template (Bonus #3)',
                                <span key="vip">Komunitas Grup VIP Diskusi Lifetime <strong style={{ color: '#060818', background: '#00f5a0', padding: '2px 6px', borderRadius: '4px', fontSize: '0.85em', fontWeight: 900 }}>👑 VIP</strong> (Bonus #4)</span>,
                                'FB PRO Monetization Playbook (Bonus #5)',
                            ].map((item, i) => <li key={i}>{item}</li>)}
                        </ul>

                        <Link prefetch={false}
                            href="/checkout"
                            className="btn-clay btn-primary btn-pulse"
                            style={{ display: 'flex', width: '100%', justifyContent: 'center', fontSize: '1.05rem', padding: '18px 24px' }}>
                            ⚡ Amankan Slot Sekarang - {fmtRp(pricing.hargaPromo)}
                        </Link>

                        <p className="guarantee">🛡️ Garansi Uang Kembali · 🔒 Pembayaran 100% Aman</p>
                    </div>
                </div>
            </ScrollReveal>
        </>
    );
}

