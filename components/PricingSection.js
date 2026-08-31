'use client';
import Link from 'next/link';
import CountdownTimer from './CountdownTimer';
import ScrollReveal from './ScrollReveal';

const WHAT_YOU_GET = [
    { icon: '🎥', title: 'Video Modul Akses Lifetime', desc: 'Belajar kapan saja, di mana saja. Materi berbentuk VIDEO yang selalu diperbarui jika ada update strategi atau tools terbaru — tanpa biaya tambahan.', val: 'Rp 497.000', color: '#4d96ff', badge: 'ALWAYS UPDATED' },
    { icon: '📖', title: 'Materi Book Eksklusif', desc: 'Buku digital lengkap membahas: cara konten cepat viral, membangun personal brand, hingga strategi menghasilkan uang dari konten secara konsisten.', val: 'Rp 197.000', color: '#ff9f43', badge: 'BONUS' },
    { icon: '👑', title: 'Grup VIP Diskusi Lifetime', desc: 'Akses seumur hidup ke grup eksklusif member Dunia Konten. Diskusi strategi, tanya jawab langsung dengan mentor, dan update informasi terbaru seputar konten & monetisasi.', val: 'Rp 300.000', color: '#c77dff', badge: 'VIP LIFETIME' },
    { icon: '📋', title: 'AI Prompt Vault 500+', desc: '500+ sistem prompt rahasia yang sudah terbukti menghasilkan konten viral. Copy-paste langsung, tidak perlu pusing mikir dari nol.', val: 'Rp 197.000', color: '#6bcb77', badge: 'BONUS' },
    { icon: '🎬', title: 'Viral Video Blueprint', desc: 'Panduan struktur hook & script yang telah menghasilkan jutaan view. Template siap pakai untuk setiap jenis konten faceless.', val: 'Rp 150.000', color: '#ff6b9d', badge: 'BONUS' },
    { icon: '💰', title: 'FB PRO Monetization Playbook', desc: 'Peta jalan lengkap dari setup hingga cairkan dollar pertama ke rekening lokal kamu. Termasuk cara hindari pelanggaran & optimalkan RPM.', val: 'Rp 127.000', color: '#38d9a9', badge: 'BONUS' },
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
                <h2 className="section-title">Semua yang Kamu Butuhkan<br />Ada di Sini — Bayar Sekali</h2>
                <p className="section-sub">Total nilai lebih dari <strong style={{ color: '#c06000' }}>Rp 1.468.000</strong>. Semua kamu dapatkan dengan <strong style={{ color: '#00b894', fontWeight: 900 }}>harga {fmtRp(pricing.hargaPromo)}</strong> saja.</p>
                <div className="wyg-grid">
                    {WHAT_YOU_GET.map(w => (
                        <div key={w.title} className="wyg-card" style={{ '--wyg-color': w.color }}>
                            <div className="wyg-badge">{w.badge}</div>
                            <div className="wyg-icon">{w.icon}</div>
                            <div className="wyg-title">{w.title}</div>
                            <div className="wyg-desc">{w.desc}</div>
                            <div className="wyg-val">
                                <span style={{ textDecoration: 'line-through', opacity: 0.6, marginRight: 6, fontSize: '.78rem' }}>Senilai {w.val}</span>
                                <span style={{ color: '#00b894', fontWeight: 900 }}>GRATIS</span>
                            </div>
                        </div>
                    ))}
                </div>
            </ScrollReveal>

            <div className="divider" />

            {/* PRICING */}
            <ScrollReveal id="pricing" style={{ textAlign: 'center' }}>
                <div className="section-tag">Investasi</div>
                <h2 className="section-title">Harga Spesial Batch 6 → Penghasilan<br />Dollar Seumur Hidup</h2>
                <p className="section-sub" style={{ margin: '0 auto 32px' }}>Harga promo Batch 6 hanya <strong>{fmtRp(pricing.hargaPromo)}</strong> — naik ke {fmtRp(pricing.hargaAsli)} setelah <strong>kuota 100 orang habis</strong>.</p>

                <CountdownTimer />

                <div className="pricing-wrap">
                    <div className="pricing-card">
                        <div className="pricing-shine" />
                        <div className="pricing-badge">{pricing.badgeText}</div>
                        <div className="pricing-name">{pricing.namaKelas}</div>
                        <div className="pricing-old">{fmtRp(pricing.hargaAsli)}</div>
                        <div className="pricing-price">{fmtRp(pricing.hargaPromo)}</div>
                        <div className="pricing-period">Akses Seumur Hidup + Semua Bonus</div>

                        {/* Seats Progress */}
                        <div className="seats-bar-wrap">
                            <div className="seats-label">Tersisa <strong className="text-highlight-seat">{pricing.seatTersisa} dari {pricing.seatTotal}</strong> seat (Batch 6)</div>
                            <div className="seats-bar"><div className="seats-fill" style={{ width: `${Math.round((1 - pricing.seatTersisa / pricing.seatTotal) * 100)}%` }} /></div>
                        </div>

                        <ul className="pricing-list">
                            {[
                                '6 Modul VIDEO Konten AI (Lifetime + Selalu Update)',
                                'Panduan step-by-step dari nol sampai dapat dollar',
                                'Akses Seumur Hidup — Tidak Ada Biaya Tambahan',
                                'Materi Book Eksklusif (Viral, Personal Brand, Monetisasi)',
                                'AI Prompt Vault 500+ (Bonus #1)',
                                'Viral Video Blueprint (Bonus #2)',
                                <span key="vip">Grup VIP Diskusi Lifetime <strong style={{ color: '#e84118', background: '#ffeaa7', padding: '2px 6px', borderRadius: '4px', fontSize: '0.9em' }}>👑 VIP</strong> (Bonus #3)</span>,
                                'FB PRO Monetization Playbook (Bonus #4)',
                            ].map((item, i) => <li key={i}>{item}</li>)}
                        </ul>

                        <Link prefetch={false}
                            href="/checkout"
                            className="btn-clay btn-primary btn-pulse"
                            style={{ display: 'flex', width: '100%', justifyContent: 'center', fontSize: '1.05rem', padding: '18px 24px' }}>
                            Daftar Sekarang - {fmtRp(pricing.hargaPromo)}
                        </Link>

                        <p className="guarantee">Garansi uang kembali dengan syarat dan ketentuan berlaku</p>
                    </div>
                </div>
            </ScrollReveal>
        </>
    );
}
