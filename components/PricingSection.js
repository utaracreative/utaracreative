'use client';
import Link from 'next/link';
import CountdownTimer from './CountdownTimer';
import ScrollReveal from './ScrollReveal';

const INCLUDED_ITEMS = [
    { icon: '🎥', title: '6 Modul Video Praktis Step-by-Step', desc: 'Akses seumur hidup & gratis update materi jika ada tools baru.', tag: 'LIFETIME' },
    { icon: '👑', title: 'Grup VIP Komunitas 3.100+ Member', desc: 'Konsultasi, update algoritma, & tanya jawab seumur hidup bareng mentor.', tag: 'VIP AKSES' },
    { icon: '📋', title: 'AI Prompt Vault 500+ Siap Pakai', desc: 'Tinggal copy-paste untuk bikin ratusan script viral dalam hitungan detik.', tag: 'BONUS #1' },
    { icon: '🎬', title: 'Viral Video Hook & Script Blueprint', desc: 'Template struktur hook 3 detik pertama anti-skip penonton.', tag: 'BONUS #2' },
    { icon: '💰', title: 'FB PRO Monetization & Payout Playbook', desc: 'Panduan setup pajak W-8BEN hingga saldo dollar masuk ke rekening bank lokal.', tag: 'BONUS #3' },
    { icon: '📖', title: 'E-Book Strategi Personal Brand & Endorse', desc: 'Cara mudah dilirik brand untuk dapet bayaran endorse produk.', tag: 'BONUS #4' },
];

/**
 * Komponen section pricing yang berisi countdown timer, kartu harga,
 * dan tombol CTA checkout.
 */
export default function PricingSection({ pricing }) {
    const fmtRp = n => 'Rp ' + Number(n).toLocaleString('id-ID');

    return (
        <ScrollReveal id="pricing" style={{ textAlign: 'center' }}>
            <div className="section-tag">Penawaran Spesial</div>
            <h2 className="section-title">Semua yang Kamu Butuhkan<br />Bayar 1x — Akses Seumur Hidup</h2>
            <p className="section-sub" style={{ margin: '0 auto 24px' }}>
                Dapatkan semua modul, bonus eksklusif, dan akses grup VIP dengan harga promo <strong>{fmtRp(pricing.hargaPromo)}</strong>.
            </p>

            <CountdownTimer />

            <div className="pricing-wrap">
                <div className="pricing-card">
                    <div className="pricing-shine" />
                    <div className="pricing-badge">{pricing.badgeText || '🔥 Batch 6 — Kuota Terbatas'}</div>
                    <div className="pricing-name">{pricing.namaKelas || 'Kelas AI Konten Viral + FB PRO'}</div>
                    
                    <div className="pricing-old">{fmtRp(pricing.hargaAsli)}</div>
                    <div className="pricing-price">{fmtRp(pricing.hargaPromo)}</div>
                    <div className="pricing-period">Sekali Bayar · Tanpa Biaya Langganan · Update Gratis</div>

                    {/* Seats Progress */}
                    <div className="seats-bar-wrap">
                        <div className="seats-label">
                            Tersisa <strong className="text-highlight-seat">{pricing.seatTersisa} dari {pricing.seatTotal}</strong> slot promo
                        </div>
                        <div className="seats-bar">
                            <div
                                className="seats-fill"
                                style={{ width: `${Math.round((1 - pricing.seatTersisa / pricing.seatTotal) * 100)}%` }}
                            />
                        </div>
                    </div>

                    {/* What's included list */}
                    <div className="pricing-items-list">
                        {INCLUDED_ITEMS.map((item, idx) => (
                            <div key={idx} className="pricing-item-row">
                                <span className="pricing-item-icon">{item.icon}</span>
                                <div className="pricing-item-content">
                                    <div className="pricing-item-header">
                                        <span className="pricing-item-title">{item.title}</span>
                                        <span className="pricing-item-tag">{item.tag}</span>
                                    </div>
                                    <div className="pricing-item-desc">{item.desc}</div>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Animated Arrow Indicator */}
                    <div className="cta-arrow-indicator">
                        <span className="cta-arrow-text">👇 Amankan Slot Promo Kamu Sekarang 👇</span>
                        <div className="cta-arrow-icons">
                            <svg width="30" height="30" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <path d="M12 3V17M12 17L6 11M12 17L18 11" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
                            </svg>
                        </div>
                    </div>

                    <Link
                        prefetch={false}
                        href="/checkout"
                        className="btn-clay btn-primary btn-pulse pricing-cta-btn"
                        style={{ display: 'flex', width: '100%', justifyContent: 'center', fontSize: '1.1rem', padding: '18px 24px', marginTop: '6px' }}
                    >
                        ⚡ Amankan Slot Sekarang — {fmtRp(pricing.hargaPromo)}
                    </Link>

                    <div className="pricing-trust-badges">
                        <span>🛡️ Garansi Uang Kembali</span>
                        <span>⚡ Akses Langsung ke Email</span>
                        <span>🔒 Pembayaran 100% Aman</span>
                    </div>
                </div>
            </div>
        </ScrollReveal>
    );
}
