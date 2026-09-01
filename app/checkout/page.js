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
        fetch('/api/banks')
            .then(r => r.json())
            .then(d => {
                const list = d.banks || [];
                setBanks(list);
                if (list.length > 0) {
                    setForm(prev => ({ ...prev, bankId: prev.bankId || list[0]._id }));
                }
            })
            .catch(() => {});

        fetch('/api/public-settings')
            .then(r => r.json())
            .then(d => {
                const s = d.settings || {};
                setPixelId(s.pixelId || '');
                setPricing(prev => ({
                    hargaAsli: s.hargaAsli ? Number(s.hargaAsli) : prev.hargaAsli,
                    hargaPromo: s.hargaPromo ? Number(s.hargaPromo) : prev.hargaPromo,
                    namaKelas: s.namaKelas || prev.namaKelas,
                }));
            })
            .catch(() => { });

        // Track InitiateCheckout on page view
        if (typeof window !== 'undefined') {
            const t = setTimeout(() => {
                if (window.fbq) {
                    window.fbq('track', 'InitiateCheckout', {
                        content_name: 'Kelas Dunia Konten Batch 6',
                        currency: 'IDR',
                        value: 149000,
                        num_items: 1,
                    });
                }
            }, 500);
            return () => clearTimeout(t);
        }
    }, []);

    const fmtRp = n => 'Rp ' + Number(n).toLocaleString('id-ID');

    const handleSubmit = async e => {
        e.preventDefault();
        setError('');

        const cleanName = form.name.trim();
        const cleanEmail = form.email.trim().toLowerCase();
        const cleanPhone = form.phone.replace(/[^0-9+]/g, '');

        if (!cleanName || !cleanEmail || !cleanPhone || !form.bankId) {
            setError('Semua data wajib diisi. Silakan lengkapi form di bawah.');
            return;
        }

        // Validasi format email
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(cleanEmail)) {
            setError('Format email tidak valid. Pastikan alamat email benar untuk menerima akses kelas.');
            return;
        }

        // Validasi panjang minimum nomor WhatsApp
        if (cleanPhone.replace(/\D/g, '').length < 10) {
            setError('Nomor WhatsApp terlalu pendek. Masukkan minimal 10 digit nomor aktif.');
            return;
        }

        // Validasi nama minimal 3 karakter
        if (cleanName.length < 3) {
            setError('Nama terlalu pendek. Masukkan nama lengkap kamu.');
            return;
        }

        setLoading(true);
        try {
            const res = await fetch('/api/orders', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name: cleanName,
                    email: cleanEmail,
                    phone: cleanPhone,
                    bankId: form.bankId,
                    productName: pricing.namaKelas,
                    customAmount: pricing.hargaPromo,
                    source: utmSource,
                }),
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || 'Gagal membuat pesanan. Silakan coba lagi.');

            // Track AddPaymentInfo on successful submit
            if (typeof window !== 'undefined' && window.fbq) {
                window.fbq('track', 'AddPaymentInfo', {
                    content_name: pricing.namaKelas || 'Kelas Dunia Konten Batch 6',
                    currency: 'IDR',
                    value: pricing.hargaPromo || 149000,
                });
            }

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

            <div style={{ padding: '32px 5% 60px', maxWidth: 560, margin: '0 auto', width: '100%' }}>

                {/* Progress Stepper */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 0, marginBottom: 28 }}>
                    {STEPS.map((s, i) => (
                        <div key={s} style={{ display: 'flex', alignItems: 'center' }}>
                            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
                                <div style={{
                                    width: 36, height: 36, borderRadius: '50%',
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
                                <div style={{ width: 44, height: 2, background: 'rgba(255,255,255,0.1)', margin: '0 8px', marginBottom: 18 }} />
                            )}
                        </div>
                    ))}
                </div>

                {/* Order Summary */}
                <div style={{ background: 'linear-gradient(145deg, rgba(22,28,58,0.85), rgba(14,18,38,0.95))', border: '1px solid rgba(0,242,254,0.25)', borderRadius: 20, padding: '20px 22px', marginBottom: 22, boxShadow: '0 10px 30px rgba(0,0,0,0.5), 0 0 20px rgba(0,242,254,0.1)', position: 'relative', overflow: 'hidden', backdropFilter: 'blur(16px)' }}>
                    <div style={{ position: 'absolute', top: -20, right: -20, fontSize: '5rem', opacity: .06, pointerEvents: 'none' }}>🎓</div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
                        <div>
                            <div style={{ fontFamily: 'Nunito', fontWeight: 900, fontSize: '1.05rem', color: '#ffffff', marginBottom: 4 }}>{pricing.namaKelas}</div>
                            <div style={{ fontSize: '.8rem', color: 'var(--text2)', lineHeight: 1.5 }}>
                                Akses Seumur Hidup &nbsp;·&nbsp; 5 Bonus Eksklusif<br />
                                Update Materi Gratis &nbsp;·&nbsp; Grup VIP Diskusi
                            </div>
                        </div>
                        <div style={{ textAlign: 'right', flexShrink: 0 }}>
                            <div style={{ textDecoration: 'line-through', color: '#9098be', fontSize: '.84rem', fontWeight: 600, marginBottom: 2 }}>{fmtRp(pricing.hargaAsli)}</div>
                            <div style={{ fontFamily: 'Nunito', fontWeight: 900, fontSize: '1.55rem', color: '#00f2fe', lineHeight: 1.1, textShadow: '0 0 16px rgba(0,242,254,0.45)' }}>{fmtRp(pricing.hargaPromo)}</div>
                            <div style={{ fontSize: '.72rem', color: '#00f5a0', fontWeight: 800, marginTop: 2 }}>+ kode unik</div>
                        </div>
                    </div>
                    <div style={{ marginTop: 12, padding: '8px 12px', background: 'rgba(0,245,160,0.12)', border: '1px solid rgba(0,245,160,0.3)', borderRadius: 10, fontSize: '.8rem', color: '#00f5a0', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 6 }}>
                        🎁 Total bonus senilai <span style={{ textDecoration: 'line-through', color: '#8890b5' }}>Rp 1.468.000</span> <strong style={{ background: '#00f5a0', color: '#060818', padding: '2px 6px', borderRadius: '4px', fontWeight: 900, fontSize: '.74rem' }}>GRATIS</strong> sudah termasuk
                    </div>
                </div>

                {/* Form */}
                <div className="form-card">
                    <h2 style={{ fontFamily: 'Nunito', fontWeight: 900, fontSize: '1.25rem', marginBottom: 2, color: '#ffffff' }}>Data Pemesanan</h2>
                    <p style={{ color: 'var(--text2)', fontSize: '.84rem', marginBottom: 20 }}>Akses kelas & link VIP langsung dikirim ke email kamu.</p>

                    {error && (
                        <div style={{ background: 'rgba(255,71,87,0.12)', border: '1px solid rgba(255,71,87,0.35)', borderRadius: 12, padding: '12px 14px', marginBottom: 16, color: '#ff6b81', fontSize: '.86rem', fontWeight: 600, display: 'flex', gap: 8, alignItems: 'center' }}>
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
                            <label className="form-label" style={{ color: '#ffffff' }}>📧 Email Aktif * <span style={{ fontWeight: 500, color: 'var(--muted)', fontSize: '.76rem' }}>(untuk kirim akses)</span></label>
                            <input className="form-input" type="email" placeholder="contoh: rizky@gmail.com"
                                value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
                        </div>

                        {/* Phone */}
                        <div className="form-group">
                            <label className="form-label" style={{ color: '#ffffff' }}>📱 Nomor WhatsApp *</label>
                            <input className="form-input" type="text" inputMode="tel" placeholder="contoh: 08123456789"
                                maxLength={16} autoComplete="tel"
                                value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value.replace(/[^0-9+]/g, '') })} />
                        </div>

                        {/* Bank Cards */}
                        <div className="form-group" style={{ marginBottom: 24 }}>
                            <label className="form-label" style={{ marginBottom: 10, color: '#ffffff' }}>🏦 Pilih Bank Transfer *</label>
                            {banks.length === 0 ? (
                                <p style={{ fontSize: '.84rem', color: 'var(--muted)', background: 'rgba(255,255,255,0.04)', padding: 14, borderRadius: 12, border: '1px solid var(--border-glass)' }}>⏳ Memuat pilihan bank transfer...</p>
                            ) : (
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 10 }}>
                                    {banks.map(b => {
                                        const isSelected = form.bankId === b._id;
                                        return (
                                            <div key={b._id}
                                                onClick={() => setForm({ ...form, bankId: b._id })}
                                                style={{
                                                    padding: '12px 14px',
                                                    background: isSelected ? 'rgba(0, 242, 254, 0.14)' : 'rgba(255, 255, 255, 0.04)',
                                                    border: `1.5px solid ${isSelected ? 'var(--accent-cyan)' : 'var(--border-glass)'}`,
                                                    borderRadius: 14,
                                                    cursor: 'pointer',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    gap: 10,
                                                    boxShadow: isSelected ? '0 0 18px rgba(0,242,254,0.3)' : 'none',
                                                    transition: 'all .2s ease',
                                                    transform: isSelected ? 'scale(1.01)' : 'scale(1)'
                                                }}>
                                                <div style={{ width: 36, height: 36, borderRadius: 8, background: isSelected ? 'rgba(0,242,254,0.2)' : 'rgba(255,255,255,0.06)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.25rem', flexShrink: 0 }}>
                                                    {b.logoEmoji || '🏦'}
                                                </div>
                                                <div style={{ overflow: 'hidden', flex: 1 }}>
                                                    <div style={{ fontWeight: 800, fontSize: '.88rem', color: '#ffffff', whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden' }}>{b.bankName}</div>
                                                    <div style={{ fontSize: '.7rem', color: 'var(--text2)', marginTop: 1, whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden' }}>a.n {b.accountHolder}</div>
                                                </div>
                                                {isSelected && <span style={{ color: '#00f5a0', fontSize: '1rem', fontWeight: 900 }}>✓</span>}
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>

                        {/* Unique code info */}
                        <div style={{ background: 'rgba(0,242,254,0.06)', borderRadius: 12, padding: '12px 14px', marginBottom: 20, border: '1.5px dashed rgba(0,242,254,0.3)' }}>
                            <p style={{ fontSize: '.81rem', color: 'var(--text2)', lineHeight: 1.6 }}>
                                💡 <strong style={{ color: '#ffffff' }}>Kode Unik:</strong> Nominal transfer menyertakan 3 digit unik (misal: Rp 149.<strong style={{ color: 'var(--accent-cyan)' }}>247</strong>) agar pesananmu terverifikasi otomatis.
                            </p>
                        </div>

                        <button type="submit" className="btn-clay btn-primary" disabled={loading}
                            style={{ width: '100%', fontSize: '1.02rem', padding: '15px 20px', opacity: loading ? .7 : 1, position: 'relative', overflow: 'hidden' }}>
                            {loading ? (
                                <span style={{ display: 'flex', alignItems: 'center', gap: 10, justifyContent: 'center' }}>
                                    <span style={{ display: 'inline-block', width: 18, height: 18, border: '2.5px solid rgba(6,8,24,.4)', borderTopColor: '#060818', borderRadius: '50%', animation: 'spinLoader .7s linear infinite' }} />
                                    Memproses Pesanan...
                                </span>
                            ) : '🔒 Lanjut ke Pembayaran →'}
                        </button>
                    </form>
                </div>

                <p style={{ textAlign: 'center', marginTop: 16, fontSize: '.78rem', color: 'var(--muted)', lineHeight: 1.7 }}>
                    🛡️ Data kamu aman &nbsp;·&nbsp; 🔒 Enkripsi SSL &nbsp;·&nbsp; ✅ Garansi Uang Kembali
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
