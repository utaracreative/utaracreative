'use client';
import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';

const DEFAULT_TEMPLATES = {
    custom: { label: '✏️ Tulis Sendiri', subject: '', html: '' },
    promo: {
        label: '🔥 Promo / Penawaran',
        subject: '🔥 Penawaran Spesial Khusus Kamu, {{name}}!',
        html: `<h2>Halo {{name}}! 👋</h2>
<p>Kami punya kabar baik khusus buat kamu!</p>
<p>[Tulis isi promo kamu di sini...]</p>
<p>Segera manfaatkan sebelum kehabisan!</p>
<br>
<p>Salam,<br><strong>Team UtaraCreative</strong></p>`,
    },
    info: {
        label: '📢 Pengumuman / Info',
        subject: '📢 Pengumuman Penting dari UtaraCreative',
        html: `<h2>Halo {{name}}! 📢</h2>
<p>Ada informasi penting yang ingin kami sampaikan kepada kamu.</p>
<p>[Tulis pengumuman kamu di sini...]</p>
<br>
<p>Terima kasih atas perhatiannya.</p>
<p>Salam,<br><strong>Team UtaraCreative</strong></p>`,
    },
    reminder: {
        label: '⏰ Reminder Bayar',
        subject: '⏰ Jangan Lupa Selesaikan Pembayaran Kamu, {{name}}!',
        html: `<h2>Halo {{name}}! ⏰</h2>
<p>Kami melihat kamu masih belum menyelesaikan pembayaran untuk <strong>Kelas AI Konten Viral</strong>.</p>
<p>Jangan lewatkan kesempatan emas ini! Harga promo bisa berakhir kapan saja.</p>
<p>Segera selesaikan pembayaran sebelum seat kamu diambil orang lain.</p>
<br>
<p>Salam,<br><strong>Team UtaraCreative</strong></p>`,
    },
    welcome: {
        label: '🎉 Welcome / Selamat Datang',
        subject: '🎉 Selamat Bergabung, {{name}}! Yuk Mulai Belajar',
        html: `<h2>Selamat datang, {{name}}! 🎉</h2>
<p>Kami sangat senang kamu sudah bergabung di <strong>Kelas AI Konten Viral</strong>.</p>
<p>Perjalanan kreator kamu dimulai hari ini! Berikut langkah selanjutnya:</p>
<ul>
  <li>Akses materi kelas melalui link yang sudah dikirimkan</li>
  <li>Bergabung ke grup VIP kreator</li>
  <li>Mulai praktek dari Modul 1</li>
</ul>
<p>Jika ada pertanyaan, jangan ragu untuk menghubungi kami.</p>
<br>
<p>Salam sukses,<br><strong>Team UtaraCreative</strong></p>`,
    },
};

export default function BroadcastPage() {
    const router = useRouter();
    const [targets, setTargets] = useState('approved');
    const [recipientCount, setRecipientCount] = useState(null);
    const [loadingCount, setLoadingCount] = useState(false);

    const [template, setTemplate] = useState('custom');
    const [subject, setSubject] = useState('');
    const [bodyHtml, setBodyHtml] = useState('');

    const [sending, setSending] = useState(false);
    const [result, setResult] = useState(null); // { sent, failed, total, errors }
    const [confirmed, setConfirmed] = useState(false);

    // Fetch recipient count when target changes
    const fetchCount = useCallback(async () => {
        setLoadingCount(true);
        setRecipientCount(null);
        try {
            const res = await fetch(`/api/broadcast?targets=${targets}`);
            if (res.status === 401) { window.location.href = '/admin/login'; return; }
            const data = await res.json();
            setRecipientCount(data.count ?? 0);
        } catch { setRecipientCount(0); }
        setLoadingCount(false);
    }, [targets]);

    useEffect(() => { fetchCount(); }, [fetchCount]);

    // Apply template
    useEffect(() => {
        const t = DEFAULT_TEMPLATES[template];
        if (t) {
            setSubject(t.subject);
            setBodyHtml(t.html);
        }
    }, [template]);

    const handleSend = async () => {
        if (!subject.trim() || !bodyHtml.trim()) return;
        setSending(true);
        setResult(null);
        setConfirmed(false);
        try {
            const res = await fetch('/api/broadcast', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ subject, html: wrapHtml(bodyHtml), targets }),
            });
            const data = await res.json();
            setResult(data);
        } catch (err) {
            setResult({ error: err.message });
        }
        setSending(false);
    };

    const targetOptions = [
        { value: 'approved', label: '✅ Sudah Disetujui', desc: 'Member yang pembayarannya sudah dikonfirmasi', color: '#6bcb77', bg: '#edfff4' },
        { value: 'pending', label: '⏳ Belum Bayar', desc: 'Lead yang belum menyelesaikan pembayaran', color: '#ff9f43', bg: '#fff8ed' },
        { value: 'all', label: '📣 Semua (Approved + Pending)', desc: 'Broadcast ke seluruh lead aktif', color: '#4d96ff', bg: '#eef3ff' },
    ];

    const sel = targetOptions.find(t => t.value === targets);

    return (
        <div className="dash-wrap">
            {/* Header */}
            <div className="dash-header">
                <div>
                    <div className="dash-greeting">Email Marketing 📧</div>
                    <div className="dash-title">Broadcast Email</div>
                    <div className="dash-subtitle">Kirim email massal ke lead & member kamu</div>
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: 20, alignItems: 'start' }}>

                {/* Left: Compose */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

                    {/* Template Picker */}
                    <div className="dash-card">
                        <div className="dash-card-header">
                            <div className="dash-card-title">📋 Pilih Template</div>
                        </div>
                        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', paddingTop: 4 }}>
                            {Object.entries(DEFAULT_TEMPLATES).map(([key, t]) => (
                                <button
                                    key={key}
                                    onClick={() => setTemplate(key)}
                                    style={{
                                        padding: '8px 16px', borderRadius: 100, border: '2px solid',
                                        fontFamily: 'inherit', fontWeight: 700, fontSize: '.8rem', cursor: 'pointer',
                                        background: template === key ? 'var(--clay-orange)' : '#fff',
                                        color: template === key ? '#fff' : 'var(--muted)',
                                        borderColor: template === key ? 'var(--clay-orange)' : 'rgba(0,0,0,.1)',
                                        transition: 'all .2s',
                                    }}
                                >
                                    {t.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Subject */}
                    <div className="dash-card">
                        <div className="dash-card-header">
                            <div className="dash-card-title">✉️ Subject Email</div>
                        </div>
                        <input
                            type="text"
                            value={subject}
                            onChange={e => setSubject(e.target.value)}
                            placeholder="Contoh: 🔥 Penawaran Spesial Untuk Kamu!"
                            style={{
                                width: '100%', padding: '12px 16px', borderRadius: 12,
                                border: '2px solid rgba(0,0,0,.1)', fontFamily: 'inherit',
                                fontSize: '.95rem', background: '#fafafa', boxSizing: 'border-box',
                                outline: 'none', transition: 'border .2s',
                            }}
                            onFocus={e => e.target.style.borderColor = 'var(--clay-orange)'}
                            onBlur={e => e.target.style.borderColor = 'rgba(0,0,0,.1)'}
                        />
                        <div style={{ fontSize: '.75rem', color: 'var(--muted)', marginTop: 8 }}>
                            💡 Gunakan <code style={{ background: '#f4f4f4', padding: '1px 6px', borderRadius: 5 }}>{'{{name}}'}</code> untuk nama penerima
                        </div>
                    </div>

                    {/* Body */}
                    <div className="dash-card">
                        <div className="dash-card-header">
                            <div className="dash-card-title">📝 Isi Email (HTML)</div>
                        </div>
                        <textarea
                            value={bodyHtml}
                            onChange={e => setBodyHtml(e.target.value)}
                            rows={14}
                            placeholder={'<h2>Halo {{name}}!</h2>\n<p>Isi email kamu di sini...</p>'}
                            style={{
                                width: '100%', padding: '14px 16px', borderRadius: 12,
                                border: '2px solid rgba(0,0,0,.1)', fontFamily: 'monospace',
                                fontSize: '.85rem', background: '#fafafa', boxSizing: 'border-box',
                                resize: 'vertical', lineHeight: 1.6, outline: 'none', transition: 'border .2s',
                            }}
                            onFocus={e => e.target.style.borderColor = 'var(--clay-orange)'}
                            onBlur={e => e.target.style.borderColor = 'rgba(0,0,0,.1)'}
                        />
                        <div style={{ fontSize: '.75rem', color: 'var(--muted)', marginTop: 8 }}>
                            💡 Variabel yang tersedia:{' '}
                            {['{{name}}', '{{email}}'].map(v => (
                                <code key={v} style={{ background: '#f4f4f4', padding: '1px 6px', borderRadius: 5, marginRight: 6 }}>{v}</code>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Right: Settings & Send */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 20, position: 'sticky', top: 20 }}>

                    {/* Target Selector */}
                    <div className="dash-card">
                        <div className="dash-card-header">
                            <div className="dash-card-title">🎯 Kirim Ke</div>
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                            {targetOptions.map(opt => (
                                <div
                                    key={opt.value}
                                    onClick={() => { setTargets(opt.value); setConfirmed(false); setResult(null); }}
                                    style={{
                                        padding: '14px 16px', borderRadius: 14, cursor: 'pointer',
                                        border: `2px solid ${targets === opt.value ? opt.color : 'rgba(0,0,0,.08)'}`,
                                        background: targets === opt.value ? opt.bg : '#fafafa',
                                        transition: 'all .2s',
                                        display: 'flex', alignItems: 'center', gap: 12,
                                    }}
                                >
                                    <div style={{
                                        width: 20, height: 20, borderRadius: '50%',
                                        border: `2.5px solid ${targets === opt.value ? opt.color : '#ccc'}`,
                                        background: targets === opt.value ? opt.color : 'transparent',
                                        flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    }}>
                                        {targets === opt.value && <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#fff' }} />}
                                    </div>
                                    <div>
                                        <div style={{ fontWeight: 800, fontSize: '.88rem', color: 'var(--text)' }}>{opt.label}</div>
                                        <div style={{ fontSize: '.75rem', color: 'var(--muted)', marginTop: 2 }}>{opt.desc}</div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Recipient Count */}
                        <div style={{
                            marginTop: 14, padding: '12px 16px', borderRadius: 12,
                            background: sel?.bg || '#f8f8f8',
                            border: `1.5px solid ${sel?.color || '#ddd'}33`,
                            display: 'flex', alignItems: 'center', justifyContent: 'space-between'
                        }}>
                            <span style={{ fontSize: '.85rem', fontWeight: 700, color: 'var(--text)' }}>Total Penerima:</span>
                            <span style={{ fontFamily: 'Nunito', fontWeight: 900, fontSize: '1.4rem', color: sel?.color || '#333' }}>
                                {loadingCount ? '...' : (recipientCount ?? '—')}
                            </span>
                        </div>
                    </div>

                    {/* Preview & Send */}
                    <div className="dash-card">
                        <div className="dash-card-header">
                            <div className="dash-card-title">🚀 Kirim Broadcast</div>
                        </div>

                        {!confirmed ? (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                                <div style={{
                                    background: '#fff8ed', border: '1.5px solid rgba(255,159,67,.3)',
                                    borderRadius: 12, padding: '12px 14px', fontSize: '.82rem', color: '#7a4a00', lineHeight: 1.6
                                }}>
                                    ⚠️ Email akan dikirim ke <strong>{loadingCount ? '...' : recipientCount}</strong> alamat email unik. Pastikan isi email sudah benar sebelum mengirim.
                                </div>
                                <button
                                    disabled={!subject.trim() || !bodyHtml.trim() || loadingCount || recipientCount === 0}
                                    onClick={() => setConfirmed(true)}
                                    style={{
                                        width: '100%', padding: '14px', borderRadius: 12, border: 'none',
                                        background: (!subject.trim() || !bodyHtml.trim() || recipientCount === 0)
                                            ? '#eee' : 'linear-gradient(135deg, var(--clay-orange), var(--clay-red))',
                                        color: (!subject.trim() || !bodyHtml.trim() || recipientCount === 0) ? '#aaa' : '#fff',
                                        fontFamily: 'inherit', fontWeight: 800, fontSize: '.95rem', cursor: 'pointer',
                                        transition: 'all .2s', boxShadow: (!subject.trim() || !bodyHtml.trim() || recipientCount === 0)
                                            ? 'none' : '0 4px 0 #9b3a1a, 0 6px 16px rgba(255,107,67,.3)',
                                    }}
                                >
                                    📋 Review & Konfirmasi
                                </button>
                            </div>
                        ) : (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                                {/* Summary */}
                                <div style={{ background: '#f4f4f4', borderRadius: 12, padding: '12px 14px', fontSize: '.83rem', lineHeight: 1.8 }}>
                                    <div><strong>Subject:</strong> {subject}</div>
                                    <div><strong>Penerima:</strong> {sel?.label} ({recipientCount} email)</div>
                                </div>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                                    <button
                                        onClick={() => setConfirmed(false)}
                                        style={{
                                            padding: '12px', borderRadius: 12, border: '2px solid rgba(0,0,0,.1)',
                                            background: '#fff', fontFamily: 'inherit', fontWeight: 700,
                                            fontSize: '.85rem', cursor: 'pointer', color: 'var(--muted)',
                                        }}
                                    >
                                        ← Edit
                                    </button>
                                    <button
                                        disabled={sending}
                                        onClick={handleSend}
                                        style={{
                                            padding: '12px', borderRadius: 12, border: 'none',
                                            background: sending ? '#ccc' : 'linear-gradient(135deg, #6bcb77, #38d9a9)',
                                            color: '#fff', fontFamily: 'inherit', fontWeight: 800,
                                            fontSize: '.85rem', cursor: sending ? 'not-allowed' : 'pointer',
                                            boxShadow: sending ? 'none' : '0 4px 0 #2a7a40',
                                            transition: 'all .2s',
                                        }}
                                    >
                                        {sending ? '⏳ Mengirim...' : '✅ Kirim Sekarang'}
                                    </button>
                                </div>
                                {sending && (
                                    <div style={{ textAlign: 'center', fontSize: '.82rem', color: 'var(--muted)', lineHeight: 1.7 }}>
                                        Sedang mengirim email...<br />
                                        <span style={{ fontSize: '.76rem' }}>Mohon tunggu, jangan tutup halaman ini.</span>
                                    </div>
                                )}
                            </div>
                        )}

                        {/* Result */}
                        {result && (
                            <div style={{
                                marginTop: 14, borderRadius: 14, overflow: 'hidden',
                                border: result.error ? '1.5px solid #ff6b6b' : '1.5px solid #6bcb77',
                            }}>
                                <div style={{
                                    padding: '14px 16px',
                                    background: result.error ? '#ffeaea' : '#edfff4',
                                    display: 'flex', alignItems: 'center', gap: 12,
                                }}>
                                    <span style={{ fontSize: '1.5rem' }}>{result.error ? '❌' : '✅'}</span>
                                    <div>
                                        {result.error ? (
                                            <div style={{ fontWeight: 800, color: '#9b2020', fontSize: '.9rem' }}>
                                                Gagal: {result.error}
                                            </div>
                                        ) : (
                                            <>
                                                <div style={{ fontWeight: 800, color: '#1a7a40', fontSize: '.9rem' }}>
                                                    Broadcast Selesai!
                                                </div>
                                                <div style={{ fontSize: '.8rem', color: '#2a8a50', marginTop: 2 }}>
                                                    ✉️ Terkirim: <strong>{result.sent}</strong>
                                                    {result.failed > 0 && <> · ❌ Gagal: <strong>{result.failed}</strong></>}
                                                    {' '}dari {result.total} penerima
                                                </div>
                                            </>
                                        )}
                                    </div>
                                </div>
                                {result.errors?.length > 0 && (
                                    <div style={{ padding: '10px 16px', background: '#fff', fontSize: '.76rem', color: '#9b2020' }}>
                                        <strong>Email yang gagal:</strong>
                                        {result.errors.map((e, i) => (
                                            <div key={i} style={{ marginTop: 4 }}>• {e.email}: {e.error}</div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}
                    </div>

                    {/* HTML Preview */}
                    {bodyHtml && (
                        <div className="dash-card">
                            <div className="dash-card-header">
                                <div className="dash-card-title">👁️ Preview Email</div>
                            </div>
                            <div style={{
                                border: '1.5px solid rgba(0,0,0,.08)', borderRadius: 12,
                                overflow: 'hidden', background: '#fff',
                            }}>
                                <iframe
                                    srcDoc={wrapHtmlPreview(bodyHtml)}
                                    style={{ width: '100%', height: 280, border: 'none', display: 'block' }}
                                    title="Email Preview"
                                    sandbox="allow-same-origin"
                                />
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Mobile responsive styles */}
            <style>{`
        @media (max-width: 768px) {
          .dash-wrap > div[style*="grid-template-columns"] {
            grid-template-columns: 1fr !important;
          }
          .dash-wrap > div[style*="grid-template-columns"] > div:last-child {
            position: static !important;
          }
        }
      `}</style>
        </div>
    );
}

function wrapHtml(body) {
    return `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<style>
  body { font-family: 'Segoe UI', sans-serif; background: #f5f5f5; margin: 0; padding: 0; color: #1a1a2e; }
  .container { max-width: 600px; margin: 30px auto; background: #fff; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 20px rgba(0,0,0,0.08); }
  .header { background: linear-gradient(135deg, #ff9f43, #ff6b6b); padding: 32px 30px; text-align: center; }
  .header h1 { color: #fff; margin: 0; font-size: 1.6rem; }
  .body { padding: 32px 30px; line-height: 1.7; }
  .body h2 { color: #1a1a2e; margin-top: 0; }
  .body p { color: #555; }
  .body ul { color: #555; }
  .footer { background: #f8f8f8; padding: 18px 30px; text-align: center; color: #999; font-size: 0.8rem; }
  a { color: #ff6b35; }
</style>
</head>
<body>
<div class="container">
  <div class="header"><h1>⚡ UtaraCreative</h1></div>
  <div class="body">${body}</div>
  <div class="footer">© ${new Date().getFullYear()} UtaraCreative &middot; utaracreative.com</div>
</div>
</body>
</html>`;
}

function wrapHtmlPreview(body) {
    return wrapHtml(body.replace(/{{name}}/g, 'Budi Santoso').replace(/{{email}}/g, 'budi@example.com'));
}
