'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function CheckoutPage() {
    const router = useRouter();
    const [banks, setBanks] = useState([]);
    const [form, setForm] = useState({ name: '', email: '', phone: '', bankId: '' });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [pricing, setPricing] = useState({ hargaAsli: 597000, hargaPromo: 149000, namaKelas: 'Kelas AI Konten Viral + FB PRO Batch 6' });
    const [utmSource, setUtmSource] = useState('organic');
    const [pixelId, setPixelId] = useState('');

    useEffect(() => {
        // Smart source detection: auto-detect platform from URL params, referer, UA
        const params = new URLSearchParams(window.location.search);
        const ref = document.referrer || '';
        const ua = navigator.userAgent || '';

        let src = params.get('utm_source') || params.get('source');

        if (!src) {
            if (params.get('fbclid')) src = 'facebook';
            else if (params.get('ttclid')) src = 'tiktok';
            else if (params.get('gclid') || params.get('gad_source')) src = 'google';
            else if (params.get('igshid') || params.get('igsh')) src = 'instagram';
        }

        if (!src) {
            if (/\bFBAN\/|FBAN\/|FBAV\/|FB_IAB|Instagram/.test(ua) && /Instagram/.test(ua)) src = 'instagram';
            else if (/\bFBAN\/|FBAN\/|FBAV\/|FB_IAB/.test(ua)) src = 'facebook';
            else if (/musical_ly|BytedanceWebview|TikTok/.test(ua)) src = 'tiktok';
        }

        if (!src) {
            if (/facebook\.com|fb\.com/.test(ref)) src = 'facebook';
            else if (/instagram\.com/.test(ref)) src = 'instagram';
            else if (/tiktok\.com/.test(ref)) src = 'tiktok';
            else if (/google\.com|google\.co/.test(ref)) src = 'google';
            else if (/youtube\.com|youtu\.be/.test(ref)) src = 'youtube';
            else if (/twitter\.com|t\.co/.test(ref)) src = 'twitter';
            else if (/whatsapp\.com/.test(ref)) src = 'whatsapp';
        }

        if (src) {
            sessionStorage.setItem('utm_source', src.toLowerCase());
            setUtmSource(src.toLowerCase());
        } else {
            // Fallback: use value saved by landing page
            const saved = sessionStorage.getItem('utm_source');
            if (saved) setUtmSource(saved);
        }
    }, []);

    useEffect(() => {
        fetch('/api/banks').then(r => r.json()).then(d => setBanks(d.banks || []));
        fetch('/api/public-settings').then(r => r.json()).then(d => {
            const s = d.settings || {};
            setPixelId(s.pixelId || '');
            setPricing(prev => ({
                hargaAsli: s.hargaAsli ? Number(s.hargaAsli) : prev.hargaAsli,
                hargaPromo: s.hargaPromo ? Number(s.hargaPromo) : prev.hargaPromo,
                namaKelas: s.namaKelas || prev.namaKelas,
            }));
        }).catch(() => { });
    }, []);

    const fmtRp = n => 'Rp ' + Number(n).toLocaleString('id-ID');

    const handleSubmit = async e => {
        e.preventDefault();
        setError('');

        if (typeof window !== 'undefined') {
            const checkFbq = setInterval(() => {
                if (window.fbq) {
                    // Pixel sudah di-init oleh MetaPixel component, langsung track event
                    window.fbq('track', 'InitiateCheckout');
                    clearInterval(checkFbq);
                }
            }, 100);

            // Timeout after 3 seconds so it doesn't run forever
            setTimeout(() => clearInterval(checkFbq), 3000);
        }
        if (!form.name || !form.email || !form.phone || !form.bankId) {
            setError('Semua field harus diisi.');
            return;
        }
        // Validasi format email
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(form.email)) {
            setError('Format email tidak valid. Pastikan alamat email kamu benar ya, karena akses kelas dikirim ke email ini.');
            return;
        }
        // Validasi panjang minimum nomor WhatsApp
        if (form.phone.replace(/\D/g, '').length < 10) {
            setError('Nomor WhatsApp terlalu pendek. Pastikan nomor dimasukkan dengan benar (minimal 10 digit).');
            return;
        }
        // Validasi nama minimal 2 kata atau 3 karakter
        if (form.name.trim().length < 3) {
            setError('Nama terlalu pendek. Masukkan nama lengkap kamu.');
            return;
        }
        setLoading(true);
        try {
            const res = await fetch('/api/orders', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ...form, source: utmSource }),
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || 'Gagal membuat order');
            router.push(`/payment/${data.orderId}`);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const STEPS = ['Data Kamu', 'Pembayaran', 'Konfirmasi'];

    return (
        <div className="page-minimal">
            {/* Header */}
            <nav style={{ position: 'sticky', top: 0, background: 'rgba(9,10,22,0.85)', backdropFilter: 'blur(20px)', WebkitBackdropFilter: 'blur(20px)', padding: '14px 5%', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid var(--border-glass)', zIndex: 100, boxShadow: '0 4px 20px rgba(0,0,0,.4)' }}>
                <Link href="/" className="logo" style={{ fontSize: '1.15rem' }}>⚡ UtaraCreative</Link>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '.82rem', color: 'var(--accent-green)', fontWeight: 700, background: 'rgba(0,245,160,0.1)', border: '1px solid rgba(0,245,160,0.25)', borderRadius: 100, padding: '6px 14px' }}>
                    🔒 Pembayaran 100% Aman
                </div>
            </nav>

            <div style={{ padding: '36px 5% 60px', maxWidth: 560, margin: '0 auto', width: '100%' }}>

                {/* Progress Stepper */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 0, marginBottom: 32 }}>
                    {STEPS.map((s, i) => (
                        <div key={s} style={{ display: 'flex', alignItems: 'center' }}>
                            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
                                <div style={{
                                    width: 38, height: 38, borderRadius: '50%',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    background: i === 0 ? 'linear-gradient(135deg, var(--accent-cyan), var(--accent-purple))' : 'rgba(255,255,255,0.06)',
                                    color: i === 0 ? '#060818' : 'var(--muted)',
                                    border: i === 0 ? 'none' : '1px solid var(--border-glass)',
                                    fontSize: '.85rem', fontWeight: 900,
                                    boxShadow: i === 0 ? '0 0 20px rgba(0,242,254,0.4)' : 'none',
                                    transition: 'all .3s',
                                }}>{i + 1}</div>
                                <span style={{ fontSize: '.74rem', fontWeight: i === 0 ? 800 : 600, color: i === 0 ? 'var(--accent-cyan)' : 'var(--muted)', whiteSpace: 'nowrap' }}>{s}</span>
                            </div>
                            {i < STEPS.length - 1 && (
                                <div style={{ width: 50, height: 2, background: 'rgba(255,255,255,0.1)', margin: '0 8px', marginBottom: 18 }} />
                            )}
                        </div>
                    ))}
                </div>

                {/* Order Summary */}
                <div style={{ background: 'linear-gradient(145deg, rgba(22,28,58,0.85), rgba(14,18,38,0.95))', border: '1px solid rgba(0,242,254,0.25)', borderRadius: 22, padding: '22px 24px', marginBottom: 24, boxShadow: '0 10px 30px rgba(0,0,0,0.5), 0 0 20px rgba(0,242,254,0.1)', position: 'relative', overflow: 'hidden', backdropFilter: 'blur(16px)' }}>
                    <div style={{ position: 'absolute', top: -20, right: -20, fontSize: '5rem', opacity: .06, pointerEvents: 'none' }}>🎓</div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
                        <div>
                            <div style={{ fontFamily: 'Nunito', fontWeight: 900, fontSize: '1.1rem', color: '#ffffff', marginBottom: 6 }}>{pricing.namaKelas}</div>
                            <div style={{ fontSize: '.82rem', color: 'var(--text2)', lineHeight: 1.6 }}>
                                Akses seumur hidup &nbsp;·&nbsp; 5 bonus eksklusif<br />
                                Update materi gratis &nbsp;·&nbsp; Grup VIP Kreator
                            </div>
                        </div>
                        <div style={{ textAlign: 'right', flexShrink: 0 }}>
                            <div style={{ textDecoration: 'line-through', color: '#9098be', fontSize: '.88rem', fontWeight: 600, marginBottom: 2 }}>{fmtRp(pricing.hargaAsli)}</div>
                            <div style={{ fontFamily: 'Nunito', fontWeight: 900, fontSize: '1.65rem', color: '#00f2fe', lineHeight: 1.1, textShadow: '0 0 16px rgba(0,242,254,0.45)' }}>{fmtRp(pricing.hargaPromo)}</div>
                            <div style={{ fontSize: '.75rem', color: '#00f5a0', fontWeight: 800, marginTop: 3 }}>+ kode unik</div>
                        </div>
                    </div>
                    <div style={{ marginTop: 14, padding: '10px 14px', background: 'rgba(0,245,160,0.12)', border: '1px solid rgba(0,245,160,0.3)', borderRadius: 12, fontSize: '.84rem', color: '#00f5a0', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 6 }}>
                        Bonus <span style={{ textDecoration: 'line-through', color: '#8890b5' }}>Rp 871.000</span> <strong style={{ color: '#ffffff', background: '#00f5a0', color: '#060818', padding: '2px 8px', borderRadius: '6px', fontWeight: 900, fontSize: '.78rem' }}>GRATIS</strong> sudah termasuk
                    </div>
                </div>

                {/* Form */}
                <div className="form-card">
                    <h2 style={{ fontFamily: 'Nunito', fontWeight: 900, fontSize: '1.3rem', marginBottom: 4, color: '#ffffff' }}>Data Pemesanan</h2>
                    <p style={{ color: 'var(--text2)', fontSize: '.88rem', marginBottom: 24 }}>Isi data dengan benar - email dipakai untuk kirim akses kelas.</p>

                    {error && (
                        <div style={{ background: 'rgba(255,71,87,0.12)', border: '1px solid rgba(255,71,87,0.35)', borderRadius: 12, padding: '12px 16px', marginBottom: 18, color: '#ff6b81', fontSize: '.88rem', fontWeight: 600, display: 'flex', gap: 8, alignItems: 'center' }}>
                            ⚠️ {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit}>
                        {/* Name */}
                        <div className="form-group">
                            <label className="form-label" style={{ color: '#ffffff' }}>👤 Nama Lengkap *</label>
                            <input className="form-input" type="text" placeholder="contoh: Rizky Darmawan"
                                value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
                        </div>

                        {/* Email */}
                        <div className="form-group">
                            <label className="form-label" style={{ color: '#ffffff' }}>📧 Email Aktif * <span style={{ fontWeight: 500, color: 'var(--muted)', fontSize: '.78rem' }}>(untuk kirim akses kelas)</span></label>
                            <input className="form-input" type="email" placeholder="contoh: rizky@gmail.com"
                                value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
                        </div>

                        {/* Phone */}
                        <div className="form-group">
                            <label className="form-label" style={{ color: '#ffffff' }}>📱 Nomor WhatsApp *</label>
                            <input className="form-input" type="text" inputMode="tel" placeholder="contoh: 08123456789"
                                maxLength={15} autoComplete="tel"
                                value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value.replace(/[^0-9+]/g, '') })} />
                        </div>

                        {/* Bank Cards */}
                        <div className="form-group" style={{ marginBottom: 28 }}>
                            <label className="form-label" style={{ marginBottom: 14, color: '#ffffff' }}>🏦 Pilih Bank Transfer *</label>
                            {banks.length === 0 ? (
                                <p style={{ fontSize: '.84rem', color: 'var(--muted)', background: 'rgba(255,255,255,0.04)', padding: 16, borderRadius: 12, border: '1px solid var(--border-glass)' }}>⚠️ Belum ada bank terdaftar. Hubungi admin.</p>
                            ) : (
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                                    {banks.map(b => {
                                        const isSelected = form.bankId === b._id;
                                        return (
                                            <div key={b._id}
                                                onClick={() => setForm({ ...form, bankId: b._id })}
                                                style={{
                                                    padding: '14px',
                                                    background: isSelected ? 'rgba(0, 242, 254, 0.12)' : 'rgba(255, 255, 255, 0.04)',
                                                    border: `1.5px solid ${isSelected ? 'var(--accent-cyan)' : 'var(--border-glass)'}`,
                                                    borderRadius: 16,
                                                    cursor: 'pointer',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    gap: 12,
                                                    boxShadow: isSelected ? '0 0 20px rgba(0,242,254,0.25)' : 'none',
                                                    transition: 'all .25s cubic-bezier(0.4, 0, 0.2, 1)',
                                                    transform: isSelected ? 'scale(1.02)' : 'scale(1)'
                                                }}>
                                                <div style={{ width: 40, height: 40, borderRadius: 10, background: isSelected ? 'rgba(0,242,254,0.2)' : 'rgba(255,255,255,0.06)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.4rem', flexShrink: 0 }}>
                                                    {b.logoEmoji || '🏦'}
                                                </div>
                                                <div style={{ overflow: 'hidden' }}>
                                                    <div style={{ fontWeight: 800, fontSize: '.92rem', color: '#ffffff', whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden' }}>{b.bankName}</div>
                                                    <div style={{ fontSize: '.72rem', color: 'var(--text2)', marginTop: 2, whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden' }}>a.n {b.accountHolder}</div>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>

                        {/* Unique code info */}
                        <div style={{ background: 'rgba(0,242,254,0.06)', borderRadius: 14, padding: '14px 16px', marginBottom: 24, border: '1.5px dashed rgba(0,242,254,0.3)' }}>
                            <p style={{ fontSize: '.84rem', color: 'var(--text2)', lineHeight: 1.65 }}>
                                💡 <strong style={{ color: '#ffffff' }}>Kode Unik:</strong> Setiap order mendapat 3 digit kode unik di akhir nominal transfer (misal Rp 149.<strong style={{ color: 'var(--accent-cyan)' }}>247</strong>). Ini memudahkan verifikasi pembayaranmu.
                            </p>
                        </div>

                        <button type="submit" className="btn-clay btn-primary" disabled={loading}
                            style={{ width: '100%', fontSize: '1.05rem', padding: '16px 24px', opacity: loading ? .7 : 1, position: 'relative', overflow: 'hidden' }}>
                            {loading ? (
                                <span style={{ display: 'flex', alignItems: 'center', gap: 10, justifyContent: 'center' }}>
                                    <span style={{ display: 'inline-block', width: 18, height: 18, border: '2.5px solid rgba(6,8,24,.4)', borderTopColor: '#060818', borderRadius: '50%', animation: 'spinLoader .7s linear infinite' }} />
                                    Memproses...
                                </span>
                            ) : '🔒 Lanjut ke Pembayaran →'}
                        </button>
                    </form>
                </div>

                <p style={{ textAlign: 'center', marginTop: 18, fontSize: '.8rem', color: 'var(--muted)', lineHeight: 1.8 }}>
                    🛡️ Data kamu aman &nbsp;·&nbsp; 🔒 Enkripsi SSL &nbsp;·&nbsp; ✅ Garansi uang kembali (S&K berlaku)
                </p>
            </div>

            <style>{`
                @keyframes spinLoader {
                    to { transform: rotate(360deg); }
                }
            `}</style>
        </div>
    );
}
