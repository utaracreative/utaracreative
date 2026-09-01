'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';

const compressImage = (file) => {
    return new Promise((resolve) => {
        // Timeout fallback: max 8 detik, kalau gagal pakai file asli
        const timeout = setTimeout(() => resolve(file), 8000);

        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = (event) => {
            const img = new Image();
            img.src = event.target.result;
            img.onload = () => {
                clearTimeout(timeout);
                try {
                    const canvas = document.createElement('canvas');
                    const MAX_WIDTH = 800;
                    const MAX_HEIGHT = 1200;
                    let width = img.width;
                    let height = img.height;

                    if (width > height) {
                        if (width > MAX_WIDTH) { height *= MAX_WIDTH / width; width = MAX_WIDTH; }
                    } else {
                        if (height > MAX_HEIGHT) { width *= MAX_HEIGHT / height; height = MAX_HEIGHT; }
                    }
                    canvas.width = Math.round(width);
                    canvas.height = Math.round(height);
                    const ctx = canvas.getContext('2d');
                    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
                    canvas.toBlob((blob) => {
                        clearTimeout(timeout);
                        resolve(blob
                            ? new File([blob], file.name, { type: 'image/jpeg', lastModified: Date.now() })
                            : file
                        );
                    }, 'image/jpeg', 0.82);
                } catch { clearTimeout(timeout); resolve(file); }
            };
            img.onerror = () => { clearTimeout(timeout); resolve(file); };
        };
        reader.onerror = () => { clearTimeout(timeout); resolve(file); };
    });
};


export default function PaymentPage({ params }) {
    const [order, setOrder] = useState(null);
    const [loading, setLoading] = useState(true);
    const [uploading, setUploading] = useState(false);
    const [proofFile, setProofFile] = useState(null);
    const [submitted, setSubmitted] = useState(false);
    const [error, setError] = useState('');
    const [copied, setCopied] = useState(null); // 'account' | 'amount'

    const fetchOrder = async () => {
        try {
            const res = await fetch(`/api/orders/${params.id}`);
            if (res.ok) {
                const data = await res.json();
                setOrder(data.order);
            }
        } catch { }
        setLoading(false);
    };

    useEffect(() => {
        fetchOrder();
        const interval = setInterval(fetchOrder, 30000);
        return () => clearInterval(interval);
    }, [params.id]);

    useEffect(() => {
        if (!order || typeof window === 'undefined' || !window.fbq) return;

        if (order.status === 'approved') {
            window.fbq('track', 'Purchase', {
                content_name: order.productName || 'Kelas Dunia Konten Batch 6',
                value: order.totalAmount,
                currency: 'IDR',
            }, { eventID: order._id });
        } else {
            window.fbq('track', 'AddPaymentInfo', {
                content_name: order.productName || 'Kelas Dunia Konten Batch 6',
                value: order.totalAmount,
                currency: 'IDR',
            });
        }
    }, [order?.status, order?._id]);

    const handleCopy = async (text, type) => {
        await navigator.clipboard?.writeText(text);
        setCopied(type);
        setTimeout(() => setCopied(null), 1800);
    };

    const handleSubmitProof = async e => {
        e.preventDefault();
        if (!proofFile) { setError('Pilih file gambar bukti transfer'); return; }
        setUploading(true); setError('');

        try {
            const formData = new FormData();
            formData.append('file', proofFile);

            // Timeout 30 detik agar tidak stuck diam kalau koneksi lambat
            const controller = new AbortController();
            const uploadTimeout = setTimeout(() => controller.abort(), 30000);

            let uploadRes;
            try {
                uploadRes = await fetch('/api/upload', {
                    method: 'POST',
                    body: formData,
                    signal: controller.signal,
                });
            } catch (fetchErr) {
                if (fetchErr.name === 'AbortError') {
                    throw new Error('Koneksi terlalu lambat, coba lagi dengan jaringan yang lebih stabil.');
                }
                throw new Error('Gagal terhubung ke server. Pastikan internet kamu aktif.');
            } finally {
                clearTimeout(uploadTimeout);
            }

            const uploadData = await uploadRes.json();
            if (!uploadRes.ok) throw new Error(uploadData.error || 'Gagal upload gambar');

            await fetch(`/api/orders/${params.id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ paymentProofUrl: uploadData.url }),
            });
            setSubmitted(true);
            fetchOrder();
        } catch (err) { setError(err.message || 'Gagal mengirim. Coba lagi.'); }
        finally { setUploading(false); }
    };

    const fmt = n => 'Rp ' + n?.toLocaleString('id-ID');

    if (loading) return (
        <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg)' }}>
            <div style={{ textAlign: 'center' }}>
                <div style={{ width: 56, height: 56, border: '4px solid rgba(0,242,254,.2)', borderTopColor: 'var(--accent-cyan)', borderRadius: '50%', animation: 'spinLoader .8s linear infinite', margin: '0 auto 16px' }} />
                <p style={{ color: 'var(--text2)', fontWeight: 600 }}>Memuat detail pembayaran...</p>
            </div>
            <style>{`@keyframes spinLoader { to { transform: rotate(360deg); } }`}</style>
        </div>
    );

    if (!order) return (
        <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg)' }}>
            <div className="form-card" style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '3rem', marginBottom: 12 }}>❌</div>
                <h2 style={{ fontFamily: 'Nunito', fontWeight: 900, marginBottom: 8, color: '#ffffff' }}>Order Tidak Ditemukan</h2>
                <Link href="/" className="btn-clay btn-secondary" style={{ marginTop: 16, display: 'inline-flex' }}>← Kembali ke Beranda</Link>
            </div>
        </div>
    );

    const STATUS_STEPS = [
        { key: 'pending', label: 'Menunggu Transfer', icon: '💳', color: '#ff7a18' },
        { key: 'review', label: 'Diverifikasi', icon: '🔍', color: '#00f2fe' },
        { key: 'approved', label: 'Dikonfirmasi', icon: '✅', color: '#00f5a0' },
    ];
    const currentStep = order.status === 'approved' ? 2 : order.paymentProofUrl ? 1 : 0;

    return (
        <div className="page-minimal" style={{ minHeight: '100vh', background: 'var(--bg)' }}>
            <nav style={{ position: 'sticky', top: 0, background: 'rgba(9,10,22,0.85)', backdropFilter: 'blur(20px)', WebkitBackdropFilter: 'blur(20px)', padding: '14px 5%', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid var(--border-glass)', zIndex: 100, boxShadow: '0 4px 20px rgba(0,0,0,.4)' }}>
                <Link href="/" className="logo" style={{ fontSize: '1.15rem' }}>⚡ UtaraCreative</Link>
                <span style={{ fontSize: '.82rem', color: 'var(--text2)', fontWeight: 600 }}>
                    ID: <strong style={{ color: 'var(--accent-cyan)' }}>{order._id?.toString().slice(-8).toUpperCase()}</strong>
                </span>
            </nav>

            <div style={{ padding: '36px 5% 60px', maxWidth: 580, margin: '0 auto', width: '100%' }}>

                {/* Status Stepper */}
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'center', gap: 0, marginBottom: 30 }}>
                    {STATUS_STEPS.map((step, i) => (
                        <div key={step.key} style={{ display: 'flex', alignItems: 'center' }}>
                            <div style={{ textAlign: 'center' }}>
                                <div style={{
                                    width: 52, height: 52, borderRadius: '50%',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    fontSize: '1.4rem',
                                    background: i <= currentStep
                                        ? `linear-gradient(135deg, ${step.color}, ${step.color}bb)`
                                        : 'rgba(255,255,255,0.06)',
                                    border: `2px solid ${i <= currentStep ? step.color : 'var(--border-glass)'}`,
                                    boxShadow: i <= currentStep ? `0 0 20px ${step.color}55` : 'none',
                                    transition: 'all .5s',
                                }}>
                                    {i <= currentStep ? step.icon : <span style={{ fontSize: '.85rem', color: 'var(--muted)', fontWeight: 800 }}>{i + 1}</span>}
                                </div>
                                <div style={{ fontSize: '.72rem', fontWeight: 700, marginTop: 8, color: i <= currentStep ? step.color : 'var(--muted)', maxWidth: 80, textAlign: 'center', lineHeight: 1.3 }}>
                                    {step.label}
                                </div>
                            </div>
                            {i < STATUS_STEPS.length - 1 && (
                                <div style={{ height: 2, width: 44, background: i < currentStep ? STATUS_STEPS[i + 1].color : 'rgba(255,255,255,0.1)', borderRadius: 100, transition: 'background .5s', margin: '0 6px', marginBottom: 28 }} />
                            )}
                        </div>
                    ))}
                </div>

                {/* Approved banner */}
                {order.status === 'approved' && (
                    <div style={{ background: 'linear-gradient(135deg, rgba(0,245,160,0.15), rgba(0,242,254,0.1))', border: '1.5px solid rgba(0,245,160,0.4)', borderRadius: 22, padding: '28px', marginBottom: 24, textAlign: 'center', boxShadow: '0 10px 30px rgba(0,0,0,0.4), 0 0 25px rgba(0,245,160,0.2)' }}>
                        <div style={{ fontSize: '3.5rem', marginBottom: 10, animation: 'bounceIn .6s cubic-bezier(.34,1.56,.64,1)' }}>🎉</div>
                        <h2 style={{ fontFamily: 'Nunito', fontWeight: 900, color: '#00f5a0', marginBottom: 8, fontSize: '1.4rem' }}>Pembayaran Dikonfirmasi!</h2>
                        <p style={{ color: 'var(--text)', fontSize: '.95rem', lineHeight: 1.7 }}>
                            Akses kelas sudah dikirim ke <strong style={{ color: '#ffffff' }}>{order.email}</strong>.<br />Cek inbox (dan folder spam) kamu ya!
                        </p>
                        <Link href="/" className="btn-clay btn-secondary" style={{ display: 'inline-flex', marginTop: 18, fontSize: '.9rem', padding: '12px 24px' }}>← Kembali ke Beranda</Link>
                    </div>
                )}

                {/* Rejected banner */}
                {order.status === 'rejected' && (
                    <div style={{ background: 'rgba(255,71,87,0.15)', border: '1.5px solid rgba(255,71,87,0.4)', borderRadius: 22, padding: '24px', marginBottom: 24, textAlign: 'center', boxShadow: '0 10px 30px rgba(0,0,0,0.4)' }}>
                        <div style={{ fontSize: '2.5rem', marginBottom: 8 }}>❌</div>
                        <h2 style={{ fontFamily: 'Nunito', fontWeight: 900, color: '#ff6b81', marginBottom: 6 }}>Pembayaran Ditolak</h2>
                        <p style={{ color: 'var(--text2)', fontSize: '.9rem' }}>Hubungi admin via WhatsApp untuk bantuan.</p>
                    </div>
                )}

                {/* Main card */}
                <div className="form-card">
                    <h2 style={{ fontFamily: 'Nunito', fontWeight: 900, fontSize: '1.25rem', marginBottom: 20, color: '#ffffff' }}>💳 Detail Pembayaran</h2>

                    {/* Info rows */}
                    {[['👤 Nama', order.name], ['📧 Email', order.email], ['📱 WhatsApp', order.phone]].map(([label, val]) => (
                        <div key={label} style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 0', borderBottom: '1px solid var(--border-glass)', fontSize: '.92rem' }}>
                            <span style={{ color: 'var(--text2)', fontWeight: 600 }}>{label}</span>
                            <span style={{ fontWeight: 700, color: '#ffffff' }}>{val}</span>
                        </div>
                    ))}

                    {/* Payment box */}
                    <div style={{ background: 'linear-gradient(145deg, rgba(26,34,70,0.9), rgba(16,20,44,0.95))', border: '1.5px solid rgba(0,242,254,0.3)', borderRadius: 18, padding: '22px', margin: '22px 0', boxShadow: '0 10px 30px rgba(0,0,0,0.4), 0 0 20px rgba(0,242,254,0.1)' }}>
                        <p style={{ fontFamily: 'Nunito', fontWeight: 800, fontSize: '.8rem', color: 'var(--accent-cyan)', marginBottom: 14, textTransform: 'uppercase', letterSpacing: '.08em' }}>📋 Instruksi Transfer</p>

                        {[['Bank', order.bankName], ['Atas Nama', order.bankHolder]].map(([l, v]) => (
                            <div key={l} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
                                <span style={{ color: 'var(--text2)', fontSize: '.9rem' }}>{l}</span>
                                <strong style={{ fontSize: '.98rem', color: '#ffffff' }}>{v}</strong>
                            </div>
                        ))}

                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                            <span style={{ color: 'var(--text2)', fontSize: '.9rem' }}>No. Rekening</span>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                <strong style={{ fontSize: '1.05rem', letterSpacing: '.05em', color: '#ffffff' }}>{order.bankNumber}</strong>
                                <button onClick={() => handleCopy(order.bankNumber, 'account')}
                                    style={{ background: copied === 'account' ? 'rgba(0,245,160,0.2)' : 'rgba(0,242,254,0.15)', border: '1px solid rgba(0,242,254,0.3)', borderRadius: 8, padding: '5px 12px', fontSize: '.72rem', cursor: 'pointer', fontWeight: 800, color: copied === 'account' ? '#00f5a0' : 'var(--accent-cyan)', transition: 'all .25s' }}>
                                    {copied === 'account' ? '✓ Copied!' : 'COPY'}
                                </button>
                            </div>
                        </div>

                        <div style={{ borderTop: '1px dashed rgba(0,242,254,0.3)', paddingTop: 16, marginTop: 10 }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <span style={{ color: 'var(--text2)', fontSize: '.9rem' }}>Total Transfer</span>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                    <strong style={{ fontFamily: 'Nunito', fontSize: '1.65rem', color: '#00f2fe', fontWeight: 900, textShadow: '0 0 16px rgba(0,242,254,0.45)' }}>
                                        {fmt(order.totalAmount)}
                                    </strong>
                                    <button onClick={() => handleCopy(String(order.totalAmount), 'amount')}
                                        style={{ background: copied === 'amount' ? '#00f5a0' : 'linear-gradient(135deg, var(--accent-cyan), var(--accent-blue))', border: 'none', borderRadius: 8, padding: '6px 14px', fontSize: '.72rem', cursor: 'pointer', fontWeight: 900, color: '#060818', transition: 'all .25s', boxShadow: '0 0 12px rgba(0,242,254,0.3)' }}>
                                        {copied === 'amount' ? '✓ Copied!' : 'COPY'}
                                    </button>
                                </div>
                            </div>
                            <p style={{ fontSize: '.78rem', color: 'var(--accent-orange)', margin: '10px 0 0', background: 'rgba(255,122,24,0.12)', border: '1px solid rgba(255,122,24,0.25)', padding: '8px 12px', borderRadius: 10, lineHeight: 1.5 }}>
                                ⚠️ Transfer persis nominal di atas termasuk kode unik <strong style={{ color: '#ffffff' }}>+{order.uniqueCode}</strong>
                            </p>

                            {/* Tutorial Transfer */}
                            <div style={{ marginTop: 20, paddingTop: 16, borderTop: '1px solid var(--border-glass)' }}>
                                <p style={{ fontWeight: 800, fontSize: '.88rem', marginBottom: 12, color: '#ffffff' }}>📱 Cara Transfer {order.bankName}</p>

                                <div style={{ background: 'rgba(10,12,26,0.6)', borderRadius: 14, border: '1px solid var(--border-glass)', overflow: 'hidden' }}>
                                    <details style={{ borderBottom: '1px solid var(--border-glass)' }}>
                                        <summary style={{ padding: '12px 16px', fontSize: '.82rem', fontWeight: 700, cursor: 'pointer', outline: 'none', color: '#ffffff', background: 'rgba(255,255,255,0.03)' }}>Via Mobile Banking (M-Banking)</summary>
                                        <div style={{ padding: '14px 16px', fontSize: '.78rem', color: 'var(--text2)', lineHeight: 1.7 }}>
                                            1. Buka aplikasi M-Banking {order.bankName}.<br />
                                            2. Pilih menu <strong>Transfer</strong> &gt; <strong>Ke Rekening {order.bankName}</strong>.<br />
                                            3. Masukkan nomor rekening: <strong style={{ color: 'var(--accent-cyan)' }}>{order.bankNumber}</strong>.<br />
                                            4. Masukkan nominal persis: <strong style={{ color: 'var(--accent-green)' }}>{fmt(order.totalAmount)}</strong>.<br />
                                            5. Pastikan nama penerima adalah <strong style={{ color: '#ffffff' }}>{order.bankHolder}</strong>.<br />
                                            6. Selesaikan transfer dan simpan bukti transaksi.
                                        </div>
                                    </details>
                                    <details>
                                        <summary style={{ padding: '12px 16px', fontSize: '.82rem', fontWeight: 700, cursor: 'pointer', outline: 'none', color: '#ffffff', background: 'rgba(255,255,255,0.03)' }}>Via Mesin ATM</summary>
                                        <div style={{ padding: '14px 16px', fontSize: '.78rem', color: 'var(--text2)', lineHeight: 1.7 }}>
                                            1. Masukkan Kartu ATM dan PIN {order.bankName}.<br />
                                            2. Pilih menu <strong>Transaksi Lainnya</strong> &gt; <strong>Transfer</strong>.<br />
                                            3. Pilih ke sesama rekening {order.bankName}.<br />
                                            4. Masukkan rekening tujuan: <strong style={{ color: 'var(--accent-cyan)' }}>{order.bankNumber}</strong>.<br />
                                            5. Masukkan nominal transfer: <strong style={{ color: 'var(--accent-green)' }}>{order.totalAmount}</strong>.<br />
                                            6. Konfirmasi nama penerima: <strong style={{ color: '#ffffff' }}>{order.bankHolder}</strong>.<br />
                                            7. Selesaikan transaksi dan simpan struk ATM.
                                        </div>
                                    </details>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Proof upload */}
                    {order.status === 'pending' && !submitted && (
                        <form onSubmit={handleSubmitProof} style={{ background: 'rgba(12,15,34,0.7)', border: '1px solid var(--border-glass)', padding: 22, borderRadius: 18 }}>
                            <p style={{ fontWeight: 800, marginBottom: 12, fontSize: '.95rem', color: '#ffffff' }}>📎 Upload Bukti Transfer</p>

                            <label style={{ display: 'block', border: '2px dashed rgba(0,242,254,0.35)', background: proofFile ? 'rgba(0,245,160,0.1)' : 'rgba(0,242,254,0.04)', borderRadius: 14, padding: '24px 16px', textAlign: 'center', cursor: 'pointer', marginBottom: 14, transition: 'all .25s' }}>
                                <input type="file" accept="image/*" style={{ display: 'none' }} onChange={async e => {
                                    const file = e.target.files[0];
                                    if (!file) return;
                                    if (file.size > 15 * 1024 * 1024) {
                                        setError('Waduh, gambar ini lebih dari 15MB. Coba pilih jepretan/screenshot lain.');
                                        setProofFile(null);
                                    } else {
                                        setError('');
                                        const compressed = await compressImage(file);
                                        setProofFile(compressed);
                                    }
                                }} />
                                <div style={{ fontSize: '2.2rem', marginBottom: 8 }}>{proofFile ? '✅' : '📸'}</div>
                                <div style={{ fontSize: '.88rem', fontWeight: 700, color: proofFile ? 'var(--accent-green)' : 'var(--accent-cyan)' }}>
                                    {proofFile ? proofFile.name : 'Tap untuk upload gambar struk'}
                                </div>
                                <div style={{ fontSize: '.72rem', color: 'var(--muted)', marginTop: 4 }}>Otomatis dikompres &bull; Maks 15MB</div>
                            </label>

                            {error && <p style={{ color: '#ff6b81', fontSize: '.84rem', marginBottom: 12, fontWeight: 600 }}>⚠️ {error}</p>}

                            <button type="submit" className="btn-clay btn-primary" style={{ width: '100%', fontSize: '1rem', padding: '14px', opacity: (uploading || !proofFile) ? .6 : 1 }} disabled={uploading || !proofFile}>
                                {uploading
                                    ? <span style={{ display: 'flex', alignItems: 'center', gap: 8, justifyContent: 'center' }}><span style={{ width: 16, height: 16, border: '2.5px solid rgba(6,8,24,.4)', borderTopColor: '#060818', borderRadius: '50%', display: 'inline-block', animation: 'spinLoader .7s linear infinite' }} /> Mengompres & Mengirim...</span>
                                    : '📤 Kirim Bukti Transfer'}
                            </button>
                        </form>
                    )}

                    {(submitted || order.paymentProofUrl) && order.status === 'pending' && (
                        <div style={{ background: 'rgba(124,58,237,0.15)', border: '1px solid rgba(124,58,237,0.4)', borderRadius: 14, padding: '14px 18px', marginTop: 16, fontSize: '.9rem', color: '#d8b4fe', fontWeight: 600, display: 'flex', gap: 10, alignItems: 'center' }}>
                            🔍 Bukti transfer diterima. Sedang diverifikasi admin (maks 1x24 jam).
                        </div>
                    )}

                    {order.status === 'pending' && (
                        <p style={{ textAlign: 'center', fontSize: '.76rem', color: 'var(--muted)', marginTop: 18 }}>
                            🔄 Halaman ini auto-refresh setiap 30 detik
                        </p>
                    )}
                </div>

                {/* WhatsApp help */}
                <div style={{ textAlign: 'center', marginTop: 22, fontSize: '.86rem', color: 'var(--text2)' }}>
                    Ada masalah? &nbsp;
                    <a href={`https://wa.me/${order.waAdmin || '6281234567890'}?text=Halo+UtaraCreative%2C+saya+butuh+bantuan+terkait+order+ID+${order._id}`}
                        style={{ color: 'var(--accent-cyan)', fontWeight: 800, display: 'inline-flex', alignItems: 'center', gap: 4, textDecoration: 'none' }}
                        target="_blank" rel="noopener noreferrer">
                        💬 Chat WhatsApp
                    </a>
                </div>
            </div>

            <style>{`
                @keyframes spinLoader { to { transform: rotate(360deg); } }
                @keyframes bounceIn {
                    from { opacity: 0; transform: scale(0.5); }
                    to   { opacity: 1; transform: scale(1); }
                }
            `}</style>
        </div>
    );
}
