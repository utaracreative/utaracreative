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
                <div style={{ width: 56, height: 56, border: '4px solid rgba(255,159,67,.2)', borderTopColor: 'var(--clay-orange)', borderRadius: '50%', animation: 'spinLoader .8s linear infinite', margin: '0 auto 16px' }} />
                <p style={{ color: 'var(--muted)', fontWeight: 600 }}>Memuat detail pembayaran...</p>
            </div>
            <style>{`@keyframes spinLoader { to { transform: rotate(360deg); } }`}</style>
        </div>
    );

    if (!order) return (
        <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg)' }}>
            <div className="form-card" style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '3rem', marginBottom: 12 }}>❌</div>
                <h2 style={{ fontFamily: 'Nunito', fontWeight: 900, marginBottom: 8 }}>Order Tidak Ditemukan</h2>
                <Link href="/" className="btn-clay btn-secondary" style={{ marginTop: 16, display: 'inline-flex' }}>← Kembali ke Beranda</Link>
            </div>
        </div>
    );

    const STATUS_STEPS = [
        { key: 'pending', label: 'Menunggu Transfer', icon: '💳', color: '#ff9f43' },
        { key: 'review', label: 'Diverifikasi', icon: '🔍', color: '#4d96ff' },
        { key: 'approved', label: 'Dikonfirmasi', icon: '✅', color: '#6bcb77' },
    ];
    const currentStep = order.status === 'approved' ? 2 : order.paymentProofUrl ? 1 : 0;

    return (
        <div style={{ minHeight: '100vh', background: 'var(--bg)' }}>
            <nav style={{ position: 'sticky', top: 0, background: 'rgba(253,246,238,.95)', backdropFilter: 'blur(20px)', WebkitBackdropFilter: 'blur(20px)', padding: '14px 5%', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '2px solid rgba(255,159,67,.18)', zIndex: 100, boxShadow: '0 2px 16px rgba(0,0,0,.06)' }}>
                <Link href="/" className="logo" style={{ fontSize: '1.1rem' }}>⚡ UtaraCreative</Link>
                <span style={{ fontSize: '.78rem', color: 'var(--muted)', fontWeight: 600 }}>
                    ID: <strong style={{ color: 'var(--text)' }}>{order._id?.toString().slice(-8).toUpperCase()}</strong>
                </span>
            </nav>

            <div style={{ padding: '32px 5% 60px', maxWidth: 580, margin: '0 auto' }}>

                {/* Status Stepper */}
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'center', gap: 0, marginBottom: 28 }}>
                    {STATUS_STEPS.map((step, i) => (
                        <div key={step.key} style={{ display: 'flex', alignItems: 'center' }}>
                            <div style={{ textAlign: 'center' }}>
                                <div style={{
                                    width: 52, height: 52, borderRadius: '50%',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    fontSize: '1.4rem',
                                    background: i <= currentStep
                                        ? `linear-gradient(135deg, ${step.color}, ${step.color}bb)`
                                        : 'var(--bg)',
                                    border: `2.5px solid ${i <= currentStep ? step.color : 'rgba(0,0,0,.1)'}`,
                                    boxShadow: i <= currentStep ? `0 4px 0 ${step.color}44, 0 6px 20px ${step.color}33` : '0 2px 0 rgba(0,0,0,.06)',
                                    transition: 'all .5s',
                                }}>
                                    {i <= currentStep ? step.icon : <span style={{ fontSize: '.8rem', color: 'var(--muted)', fontWeight: 800 }}>{i + 1}</span>}
                                </div>
                                <div style={{ fontSize: '.65rem', fontWeight: 700, marginTop: 7, color: i <= currentStep ? step.color : 'var(--muted)', maxWidth: 72, textAlign: 'center', lineHeight: 1.3 }}>
                                    {step.label}
                                </div>
                            </div>
                            {i < STATUS_STEPS.length - 1 && (
                                <div style={{ height: 2.5, width: 40, background: i < currentStep ? STATUS_STEPS[i + 1].color : 'rgba(0,0,0,.08)', borderRadius: 100, transition: 'background .5s', margin: '0 4px', marginBottom: 28 }} />
                            )}
                        </div>
                    ))}
                </div>

                {/* Approved banner */}
                {order.status === 'approved' && (
                    <div style={{ background: 'linear-gradient(135deg, #e8f8ee, #f0fff4)', border: '2px solid rgba(107,203,119,.35)', borderRadius: 22, padding: '28px', marginBottom: 24, textAlign: 'center', boxShadow: '0 6px 0 rgba(107,203,119,.25), 0 12px 32px rgba(107,203,119,.15)' }}>
                        <div style={{ fontSize: '3.5rem', marginBottom: 10, animation: 'bounceIn .6s cubic-bezier(.34,1.56,.64,1)' }}>🎉</div>
                        <h2 style={{ fontFamily: 'Nunito', fontWeight: 900, color: '#1a7a40', marginBottom: 8, fontSize: '1.3rem' }}>Pembayaran Dikonfirmasi!</h2>
                        <p style={{ color: '#2a6a40', fontSize: '.93rem', lineHeight: 1.7 }}>
                            Akses kelas sudah dikirim ke <strong>{order.email}</strong>.<br />Cek inbox (dan folder spam) kamu ya!
                        </p>
                        <Link href="/" className="btn-clay btn-secondary" style={{ display: 'inline-flex', marginTop: 18, fontSize: '.88rem', padding: '12px 24px' }}>← Kembali ke Beranda</Link>
                    </div>
                )}

                {/* Rejected banner */}
                {order.status === 'rejected' && (
                    <div style={{ background: '#ffeaea', border: '2px solid rgba(255,107,107,.3)', borderRadius: 22, padding: '24px', marginBottom: 24, textAlign: 'center', boxShadow: '0 4px 0 rgba(255,107,107,.15)' }}>
                        <div style={{ fontSize: '2.5rem', marginBottom: 8 }}>❌</div>
                        <h2 style={{ fontFamily: 'Nunito', fontWeight: 900, color: '#9b2020', marginBottom: 6 }}>Pembayaran Ditolak</h2>
                        <p style={{ color: '#7a2020', fontSize: '.88rem' }}>Hubungi admin via WhatsApp untuk bantuan.</p>
                    </div>
                )}

                {/* Main card */}
                <div className="form-card">
                    <h2 style={{ fontFamily: 'Nunito', fontWeight: 900, fontSize: '1.2rem', marginBottom: 20 }}>💳 Detail Pembayaran</h2>

                    {/* Info rows */}
                    {[['👤 Nama', order.name], ['📧 Email', order.email], ['📱 WhatsApp', order.phone]].map(([label, val]) => (
                        <div key={label} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid rgba(0,0,0,.05)', fontSize: '.9rem' }}>
                            <span style={{ color: 'var(--muted)', fontWeight: 600 }}>{label}</span>
                            <span style={{ fontWeight: 700, color: 'var(--text)' }}>{val}</span>
                        </div>
                    ))}

                    {/* Payment box */}
                    <div style={{ background: 'linear-gradient(135deg, #fff8e6 0%, #fff3e8 100%)', border: '2px solid rgba(255,159,67,.3)', borderRadius: 18, padding: '20px', margin: '20px 0', boxShadow: '0 4px 0 rgba(255,159,67,.18)' }}>
                        <p style={{ fontFamily: 'Nunito', fontWeight: 800, fontSize: '.78rem', color: '#7a5000', marginBottom: 14, textTransform: 'uppercase', letterSpacing: '.06em' }}>📋 Instruksi Transfer</p>

                        {[['Bank', order.bankName], ['Atas Nama', order.bankHolder]].map(([l, v]) => (
                            <div key={l} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
                                <span style={{ color: 'var(--muted)', fontSize: '.87rem' }}>{l}</span>
                                <strong style={{ fontSize: '.95rem' }}>{v}</strong>
                            </div>
                        ))}

                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                            <span style={{ color: 'var(--muted)', fontSize: '.87rem' }}>No. Rekening</span>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                <strong style={{ fontSize: '1rem', letterSpacing: '.05em' }}>{order.bankNumber}</strong>
                                <button onClick={() => handleCopy(order.bankNumber, 'account')}
                                    style={{ background: copied === 'account' ? 'rgba(107,203,119,.2)' : 'rgba(255,159,67,.15)', border: 'none', borderRadius: 8, padding: '4px 10px', fontSize: '.7rem', cursor: 'pointer', fontWeight: 800, color: copied === 'account' ? '#1a7a40' : '#c06000', transition: 'all .3s' }}>
                                    {copied === 'account' ? '✓ Copied!' : 'COPY'}
                                </button>
                            </div>
                        </div>

                        <div style={{ borderTop: '2px dashed rgba(255,159,67,.3)', paddingTop: 16, marginTop: 6 }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <span style={{ color: 'var(--muted)', fontSize: '.87rem' }}>Total Transfer</span>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                    <strong style={{ fontFamily: 'Nunito', fontSize: '1.45rem', background: 'linear-gradient(135deg, var(--clay-orange), var(--clay-red))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
                                        {fmt(order.totalAmount)}
                                    </strong>
                                    <button onClick={() => handleCopy(String(order.totalAmount), 'amount')}
                                        style={{ background: copied === 'amount' ? '#1a7a40' : 'var(--clay-orange)', border: 'none', borderRadius: 8, padding: '5px 12px', fontSize: '.7rem', cursor: 'pointer', fontWeight: 800, color: '#fff', transition: 'all .3s' }}>
                                        {copied === 'amount' ? '✓ Copied!' : 'COPY'}
                                    </button>
                                </div>
                            </div>
                            <p style={{ fontSize: '.75rem', color: '#9a6020', margin: '8px 0 0', background: 'rgba(255,159,67,.1)', padding: '6px 10px', borderRadius: 8 }}>
                                ⚠️ Transfer persis nominal di atas termasuk kode unik <strong>+{order.uniqueCode}</strong>
                            </p>

                            {/* Tutorial Transfer */}
                            <div style={{ marginTop: 20, paddingTop: 16, borderTop: '1px solid rgba(0,0,0,.08)' }}>
                                <p style={{ fontWeight: 800, fontSize: '.85rem', marginBottom: 12, color: 'var(--text)' }}>📱 Cara Transfer {order.bankName}</p>

                                <div style={{ background: '#fff', borderRadius: 12, border: '1px solid rgba(0,0,0,.05)', overflow: 'hidden' }}>
                                    <details style={{ borderBottom: '1px solid rgba(0,0,0,.04)' }}>
                                        <summary style={{ padding: '12px 14px', fontSize: '.8rem', fontWeight: 700, cursor: 'pointer', outline: 'none', background: '#fafafa' }}>Via Mobile Banking (M-Banking)</summary>
                                        <div style={{ padding: '12px 14px', fontSize: '.75rem', color: 'var(--muted)', lineHeight: 1.6 }}>
                                            1. Buka aplikasi M-Banking {order.bankName}.<br />
                                            2. Pilih menu <strong>Transfer</strong> &gt; <strong>Ke Rekening {order.bankName}</strong>.<br />
                                            3. Masukkan nomor rekening: <strong>{order.bankNumber}</strong>.<br />
                                            4. Masukkan nominal persis: <strong>{fmt(order.totalAmount)}</strong>.<br />
                                            5. Pastikan nama penerima adalah <strong>{order.bankHolder}</strong>.<br />
                                            6. Selesaikan tansfer dan simpan bukti transaksi.
                                        </div>
                                    </details>
                                    <details>
                                        <summary style={{ padding: '12px 14px', fontSize: '.8rem', fontWeight: 700, cursor: 'pointer', outline: 'none', background: '#fafafa' }}>Via Mesin ATM</summary>
                                        <div style={{ padding: '12px 14px', fontSize: '.75rem', color: 'var(--muted)', lineHeight: 1.6 }}>
                                            1. Masukkan Kartu ATM dan PIN {order.bankName}.<br />
                                            2. Pilih menu <strong>Transaksi Lainnya</strong> &gt; <strong>Transfer</strong>.<br />
                                            3. Pilih ke sesama rekening {order.bankName}.<br />
                                            4. Masukkan rekening tujuan: <strong>{order.bankNumber}</strong>.<br />
                                            5. Masukkan nominal transfer: <strong>{order.totalAmount}</strong>.<br />
                                            6. Konfirmasi nama penerima: <strong>{order.bankHolder}</strong>.<br />
                                            7. Selesaikan transaksi dan simpan struk ATM.
                                        </div>
                                    </details>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Proof upload */}
                    {order.status === 'pending' && !submitted && (
                        <form onSubmit={handleSubmitProof} style={{ background: '#fff', border: '1.5px solid rgba(0,0,0,.08)', padding: 20, borderRadius: 16 }}>
                            <p style={{ fontWeight: 800, marginBottom: 12, fontSize: '.9rem', color: 'var(--text)' }}>📎 Upload Bukti Transfer</p>

                            <label style={{ display: 'block', border: '2px dashed rgba(255,159,67,.4)', background: proofFile ? 'rgba(107,203,119,.08)' : 'rgba(255,159,67,.04)', borderRadius: 14, padding: '24px 16px', textAlign: 'center', cursor: 'pointer', marginBottom: 12, transition: 'all .2s' }}>
                                <input type="file" accept="image/*" style={{ display: 'none' }} onChange={async e => {
                                    const file = e.target.files[0];
                                    if (!file) return;
                                    if (file.size > 15 * 1024 * 1024) {
                                        setError('Waduh, gambar ini lebih dari 15MB. Coba pilih jepretan/screenshot lain.');
                                        setProofFile(null);
                                    } else {
                                        setError('');
                                        // ⚠️ Jangan set uploading=true di sini — itu untuk submit
                                        // Compress diam-diam tanpa blokir tombol submit
                                        const compressed = await compressImage(file);
                                        setProofFile(compressed);
                                    }
                                }} />
                                <div style={{ fontSize: '2rem', marginBottom: 6 }}>{proofFile ? '✅' : '📸'}</div>
                                <div style={{ fontSize: '.85rem', fontWeight: 700, color: proofFile ? '#1a7a40' : 'var(--clay-orange)' }}>
                                    {proofFile ? proofFile.name : 'Tap untuk upload gambar struk'}
                                </div>
                                <div style={{ fontSize: '.7rem', color: 'var(--muted)', marginTop: 4 }}>Otomatis dikompres &bull; Maks 15MB</div>
                            </label>

                            {error && <p style={{ color: '#9b2020', fontSize: '.82rem', marginBottom: 12, fontWeight: 600 }}>⚠️ {error}</p>}

                            <button type="submit" className="btn-clay btn-primary" style={{ width: '100%', fontSize: '.95rem', padding: '12px', background: proofFile ? 'var(--clay-orange)' : '#ccc', boxShadow: proofFile ? '0 4px 0 rgba(220,110,20,1)' : 'none' }} disabled={uploading || !proofFile}>
                                {uploading
                                    ? <span style={{ display: 'flex', alignItems: 'center', gap: 8, justifyContent: 'center' }}><span style={{ width: 16, height: 16, border: '2.5px solid rgba(255,255,255,.4)', borderTopColor: '#fff', borderRadius: '50%', display: 'inline-block', animation: 'spinLoader .7s linear infinite' }} /> Mengompres & Mengirim...</span>
                                    : '📤 Kirim Bukti Transfer'}
                            </button>
                        </form>
                    )}

                    {(submitted || order.paymentProofUrl) && order.status === 'pending' && (
                        <div style={{ background: '#eef0ff', border: '1.5px solid rgba(132,94,247,.25)', borderRadius: 14, padding: '14px 16px', marginTop: 16, fontSize: '.87rem', color: '#3a3abf', fontWeight: 600, display: 'flex', gap: 8, alignItems: 'center' }}>
                            🔍 Bukti transfer diterima. Sedang diverifikasi admin (maks 1x24 jam).
                        </div>
                    )}

                    {order.status === 'pending' && (
                        <p style={{ textAlign: 'center', fontSize: '.74rem', color: 'var(--muted)', marginTop: 16 }}>
                            🔄 Halaman ini auto-refresh setiap 30 detik
                        </p>
                    )}
                </div>

                {/* WhatsApp help */}
                <div style={{ textAlign: 'center', marginTop: 20, fontSize: '.84rem', color: 'var(--muted)' }}>
                    Ada masalah? &nbsp;
                    <a href={`https://wa.me/${order.waAdmin || '6281234567890'}?text=Halo+UtaraCreative%2C+saya+butuh+bantuan+terkait+order+ID+${order._id}`}
                        style={{ color: 'var(--clay-orange)', fontWeight: 800, display: 'inline-flex', alignItems: 'center', gap: 4 }}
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
