'use client';
import { useEffect, useState } from 'react';

const TABS = ['Pixel FB', 'Pixel TikTok', 'Email / SMTP', 'Video Bukti', 'Notifikasi & CS', 'Produk', 'Bank Transfer'];

export default function AdminSettingsPage() {
    const [tab, setTab] = useState(0);
    const [settings, setSettings] = useState({});
    const [banks, setBanks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [toast, setToast] = useState('');
    const [toastType, setToastType] = useState('ok');
    const [bankForm, setBankForm] = useState({ bankName: '', accountNumber: '', accountHolder: '', logoEmoji: '🏦' });
    const [addingBank, setAddingBank] = useState(false);
    const [dbError, setDbError] = useState(false);

    const [testingTelegram, setTestingTelegram] = useState(false);
    const [testingTelegram2, setTestingTelegram2] = useState(false);
    const [testingEmail, setTestingEmail] = useState(false);
    const [testingFacebook, setTestingFacebook] = useState(false);

    const showToast = (msg, type = 'ok') => { setToast(msg); setToastType(type); setTimeout(() => setToast(''), 3500); };

    useEffect(() => {
        const load = async () => {
            try {
                const sRes = await fetch('/api/settings');
                if (sRes.status === 401) { window.location.href = '/admin/login'; return; }
                const sData = await sRes.json();
                setSettings(sData.settings || {});
            } catch { setDbError(true); }
            try {
                const bRes = await fetch('/api/banks/all');
                if (bRes.ok) {
                    const bData = await bRes.json();
                    setBanks(Array.isArray(bData.banks) ? bData.banks : []);
                } else {
                    setDbError(true);
                }
            } catch { setDbError(true); }
            setLoading(false);
        };
        load();
    }, []);

    const handleSave = async () => {
        setSaving(true);
        try {
            const res = await fetch('/api/settings', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(settings),
            });
            if (res.ok) showToast('✅ Pengaturan disimpan!');
            else showToast('⚠️ Gagal menyimpan');
        } catch { showToast('⚠️ Error'); }
        setSaving(false);
    };

    const handleTestTelegram = async () => {
        if (!settings.telegramBotToken || !settings.telegramChatId) {
            showToast('⚠️ Isi Bot Token dan Chat ID dulu', 'err');
            return;
        }
        setTestingTelegram(true);
        try {
            const res = await fetch('/api/settings/test-telegram', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    telegramBotToken: settings.telegramBotToken,
                    telegramChatId: settings.telegramChatId
                }),
            });
            const data = await res.json();
            if (res.ok) {
                showToast('✅ Test Notif Terkirim ke Telegram!');
            } else {
                showToast(`⚠️ Gagal: ${data.error}`, 'err');
            }
        } catch {
            showToast('⚠️ Error saat mengirim test', 'err');
        }
        setTestingTelegram(false);
    };

    const handleTestTelegram2 = async () => {
        if (!settings.telegramBotToken2 || !settings.telegramChatId2) {
            showToast('⚠️ Isi Bot Token 2 dan Chat ID 2 dulu', 'err');
            return;
        }
        setTestingTelegram2(true);
        try {
            const res = await fetch('/api/settings/test-telegram', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    telegramBotToken: settings.telegramBotToken2,
                    telegramChatId: settings.telegramChatId2
                }),
            });
            const data = await res.json();
            if (res.ok) {
                showToast('✅ Test Notif Bot 2 Terkirim ke Telegram!');
            } else {
                showToast(`⚠️ Gagal: ${data.error}`, 'err');
            }
        } catch {
            showToast('⚠️ Error saat mengirim test', 'err');
        }
        setTestingTelegram2(false);
    };

    const handleTestEmail = async () => {
        const toEmail = prompt('Masukkan email tujuan untuk ditest:');
        if (!toEmail) return;

        setTestingEmail(true);
        try {
            const res = await fetch('/api/settings/test-email', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    to: toEmail,
                    smtpHost: settings.smtpHost,
                    smtpPort: settings.smtpPort,
                    smtpUser: settings.smtpUser,
                    smtpPass: settings.smtpPass,
                    smtpFrom: settings.smtpFrom,
                })
            });
            const data = await res.json();
            if (res.ok) {
                showToast('✅ Berhasil mengirim email test!');
            } else {
                showToast('⚠️ Gagal: ' + (data.error || 'Check SMTP Config'), 'err');
            }
        } catch (err) {
            showToast('⚠️ Gagal terhubung ke server', 'err');
        } finally {
            setTestingEmail(false);
        }
    };

    const handleTestFacebook = async () => {
        if (!settings.pixelId || !settings.pixelAccessToken) {
            showToast('⚠️ Isi Pixel ID dan Access Token dulu', 'err');
            return;
        }
        setTestingFacebook(true);
        try {
            const res = await fetch('/api/settings/test-facebook', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    pixelId: settings.pixelId,
                    pixelAccessToken: settings.pixelAccessToken,
                    pixelTestEventCode: settings.pixelTestEventCode,
                }),
            });
            const data = await res.json();
            if (res.ok) {
                showToast('✅ Test event Purchase berhasil dikirim ke Meta Events Manager!');
            } else {
                showToast(`⚠️ Gagal: ${data.error}`, 'err');
            }
        } catch {
            showToast('⚠️ Error saat mengirim test event', 'err');
        }
        setTestingFacebook(false);
    };

    const handleAddBank = async e => {
        e.preventDefault();
        if (!bankForm.bankName || !bankForm.accountNumber || !bankForm.accountHolder) {
            showToast('⚠️ Semua field bank harus diisi', 'err'); return;
        }
        setAddingBank(true);
        try {
            const res = await fetch('/api/banks', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(bankForm),
            });
            const data = await res.json();
            if (!res.ok) {
                showToast(`⚠️ ${data.error || 'Gagal tambah bank'}`, 'err');
            } else if (data.bank) {
                setBanks(prev => [data.bank, ...prev]);
                setBankForm({ bankName: '', accountNumber: '', accountHolder: '', logoEmoji: '🏦' });
                showToast('✅ Bank berhasil ditambahkan!');
            } else {
                showToast('⚠️ Respons tidak valid dari server', 'err');
            }
        } catch (err) {
            showToast('⚠️ Tidak dapat terhubung ke server', 'err');
        }
        setAddingBank(false);
    };

    const handleToggleBank = async (id, isActive) => {
        await fetch(`/api/banks/${id}`, {
            method: 'PUT', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ isActive: !isActive }),
        });
        setBanks(prev => prev.map(b => b._id === id ? { ...b, isActive: !isActive } : b));
        showToast(`Bank ${!isActive ? 'diaktifkan' : 'dinonaktifkan'}`);
    };

    const handleDeleteBank = async (id) => {
        if (!confirm('Hapus bank ini?')) return;
        await fetch(`/api/banks/${id}`, { method: 'DELETE' });
        setBanks(prev => prev.filter(b => b._id !== id));
        showToast('🗑️ Bank dihapus');
    };

    const set = (key, val) => setSettings(prev => ({ ...prev, [key]: val }));

    if (loading) return (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 80, gap: 16 }}>
            <div style={{ width: 44, height: 44, border: '4px solid rgba(255,159,67,.2)', borderTopColor: 'var(--clay-orange)', borderRadius: '50%', animation: 'adminSpin .8s linear infinite' }} />
            <p style={{ color: 'var(--muted)', fontWeight: 600 }}>Memuat pengaturan...</p>
            <style>{`@keyframes adminSpin { to { transform: rotate(360deg); } }`}</style>
        </div>
    );

    return (
        <>
            <div className="admin-header">
                <div>
                    <div className="admin-title">Settings</div>
                    <div className="admin-subtitle">Konfigurasi pixel, email, bank, dan lainnya</div>
                </div>
                <button className="btn-clay btn-primary" style={{ padding: '10px 22px', fontSize: '.88rem' }} onClick={handleSave} disabled={saving}>
                    {saving ? '⏳ Menyimpan...' : '💾 Simpan Pengaturan'}
                </button>
            </div>

            {dbError && (
                <div style={{ background: '#ffeaea', border: '1.5px solid rgba(255,107,107,.3)', borderRadius: 14, padding: '12px 18px', marginBottom: 16, fontSize: '.87rem', color: '#9b2020', fontWeight: 600, display: 'flex', gap: 10, alignItems: 'center' }}>
                    ⚠️ Tidak dapat terhubung ke database. Pastikan MongoDB berjalan dan MONGODB_URI di .env.local sudah benar.
                </div>
            )}

            {/* Tab Nav */}
            <div style={{ display: 'flex', gap: 6, marginBottom: 22, flexWrap: 'wrap', background: '#fff', padding: '8px', borderRadius: 18, border: '2px solid rgba(0,0,0,.05)', boxShadow: '0 2px 0 rgba(0,0,0,.04)', width: 'fit-content' }}>
                {TABS.map((t, i) => (
                    <button key={t} onClick={() => setTab(i)} style={{
                        padding: '9px 18px', borderRadius: 12, border: 'none', cursor: 'pointer',
                        fontFamily: 'inherit', fontWeight: 700, fontSize: '.85rem',
                        background: tab === i ? 'var(--clay-orange)' : 'transparent',
                        color: tab === i ? '#fff' : 'var(--muted)',
                        boxShadow: tab === i ? '0 3px 0 rgba(255,159,67,.3)' : 'none',
                        transition: 'all .2s',
                    }}>{t}</button>
                ))}
            </div>

            <div style={{ background: '#fff', borderRadius: 22, border: '2px solid rgba(0,0,0,.05)', padding: '28px', boxShadow: '0 4px 0 rgba(0,0,0,.04)' }}>

                {/* === PIXEL TAB === */}
                {tab === 0 && (
                    <div>
                        <h3 style={{ fontFamily: 'Nunito', fontWeight: 800, marginBottom: 6 }}>📊 Facebook Pixel & Conversions API</h3>
                        <p style={{ color: 'var(--muted)', fontSize: '.88rem', marginBottom: 24 }}>
                            Digunakan untuk tracking event Purchase ke Facebook Ads Manager via server-side Conversions API.
                        </p>
                        <div className="form-group">
                            <label className="form-label">Pixel ID</label>
                            <input className="form-input" placeholder="contoh: 1234567890123456" value={settings.pixelId || ''} onChange={e => set('pixelId', e.target.value)} />
                            <p style={{ fontSize: '.75rem', color: 'var(--muted)', marginTop: 4 }}>Temukan di Events Manager → Data Sources → Pixel</p>
                        </div>
                        <div className="form-group">
                            <label className="form-label">Access Token (Conversions API)</label>
                            <input className="form-input" type="password" placeholder="EAAxxxx..." value={settings.pixelAccessToken || ''} onChange={e => set('pixelAccessToken', e.target.value)} />
                            <p style={{ fontSize: '.75rem', color: 'var(--muted)', marginTop: 4 }}>Events Manager → Settings → Conversions API → Generate Token</p>
                        </div>
                        <div className="form-group">
                            <label className="form-label">Test Event Code (Opsional)</label>
                            <input className="form-input" placeholder="TEST12345" value={settings.pixelTestEventCode || ''} onChange={e => set('pixelTestEventCode', e.target.value)} />
                            <p style={{ fontSize: '.75rem', color: 'var(--muted)', marginTop: 4 }}>Kosongkan saat sudah production. Gunakan untuk testing di Test Events.</p>
                        </div>
                        <div style={{ background: '#e8f8ee', border: '1.5px solid rgba(107,203,119,.3)', borderRadius: 12, padding: '14px 16px', fontSize: '.83rem', color: '#1a6a40', marginBottom: 18 }}>
                            ✅ Event <strong>Purchase</strong> akan otomatis dikirim setelah admin approve order via Server Conversions API, termasuk nilai transaksi, deduplication ID, dan data pembeli (hashed SHA-256).
                        </div>

                        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                            <button
                                type="button"
                                className="btn-clay btn-secondary"
                                style={{ padding: '9px 18px', fontSize: '.85rem', display: 'inline-flex', alignItems: 'center', gap: 6 }}
                                onClick={handleTestFacebook}
                                disabled={testingFacebook}
                            >
                                {testingFacebook ? '⏳ Mengirim Test Event...' : '🧪 Test Kirim Event ke Meta Events Manager'}
                            </button>
                            <span style={{ fontSize: '.78rem', color: 'var(--muted)' }}>
                                Buka tab <strong>"Uji peristiwa" (Test Events)</strong> di Meta Events Manager untuk melihat event real-time.
                            </span>
                        </div>
                    </div>
                )}

                {/* === TIKTOK PIXEL TAB === */}
                {tab === 1 && (
                    <div>
                        <h3 style={{ fontFamily: 'Nunito', fontWeight: 800, marginBottom: 6 }}>🎵 TikTok Pixel & Events API</h3>
                        <p style={{ color: 'var(--muted)', fontSize: '.88rem', marginBottom: 24 }}>
                            Digunakan untuk tracking event <strong>CompletePayment</strong> ke TikTok Ads Manager via server-side Events API.
                        </p>
                        <div className="form-group">
                            <label className="form-label">TikTok Pixel ID</label>
                            <input className="form-input" placeholder="contoh: CXXXXXXXXXXXXXXX" value={settings.tiktokPixelId || ''} onChange={e => set('tiktokPixelId', e.target.value)} />
                            <p style={{ fontSize: '.75rem', color: 'var(--muted)', marginTop: 4 }}>Temukan di TikTok Ads Manager → Assets → Events → Manage → Pixel ID</p>
                        </div>
                        <div className="form-group">
                            <label className="form-label">Access Token (Events API)</label>
                            <input className="form-input" type="password" placeholder="Paste token dari TikTok Events Manager" value={settings.tiktokAccessToken || ''} onChange={e => set('tiktokAccessToken', e.target.value)} />
                            <p style={{ fontSize: '.75rem', color: 'var(--muted)', marginTop: 4 }}>TikTok Ads Manager → Assets → Events → Web Events → Events API → Generate Access Token</p>
                        </div>
                        <div className="form-group">
                            <label className="form-label">Test Event Code (Opsional)</label>
                            <input className="form-input" placeholder="TEST_CODE123" value={settings.tiktokTestEventCode || ''} onChange={e => set('tiktokTestEventCode', e.target.value)} />
                            <p style={{ fontSize: '.75rem', color: 'var(--muted)', marginTop: 4 }}>Kosongkan saat sudah production. Pakai untuk debug di Test Events.</p>
                        </div>
                        <div style={{ background: 'linear-gradient(135deg, #fff0f6, #ffe8f0)', border: '1.5px solid rgba(255,0,80,.2)', borderRadius: 12, padding: '14px 16px', fontSize: '.83rem', color: '#7a0030' }}>
                            🎵 Event <strong>CompletePayment</strong> akan otomatis dikirim setelah admin approve order, termasuk nilai transaksi dan email (hashed SHA-256).
                        </div>
                    </div>
                )}

                {/* === EMAIL TAB === */}
                {tab === 2 && (
                    <div>
                        <h3 style={{ fontFamily: 'Nunito', fontWeight: 800, marginBottom: 6 }}>📧 Konfigurasi Email / SMTP</h3>
                        <p style={{ color: 'var(--muted)', fontSize: '.88rem', marginBottom: 24 }}>
                            Email akses kelas dikirim otomatis ke buyer setelah pembayaran diapprove.
                        </p>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                            <div className="form-group" style={{ margin: 0 }}>
                                <label className="form-label">SMTP Host</label>
                                <input className="form-input" placeholder="smtp.gmail.com" value={settings.smtpHost || ''} onChange={e => set('smtpHost', e.target.value)} />
                            </div>
                            <div className="form-group" style={{ margin: 0 }}>
                                <label className="form-label">SMTP Port</label>
                                <input className="form-input" type="number" placeholder="587" value={settings.smtpPort || ''} onChange={e => set('smtpPort', e.target.value)} />
                            </div>
                            <div className="form-group" style={{ margin: 0 }}>
                                <label className="form-label">Username / Email Pengirim</label>
                                <input className="form-input" placeholder="noreply@utaracreative.com" value={settings.smtpUser || ''} onChange={e => set('smtpUser', e.target.value)} />
                            </div>
                            <div className="form-group" style={{ margin: 0 }}>
                                <label className="form-label">Password / App Password</label>
                                <input className="form-input" type="password" placeholder="••••••••" value={settings.smtpPass || ''} onChange={e => set('smtpPass', e.target.value)} />
                            </div>
                        </div>
                        <div className="form-group" style={{ marginTop: 16 }}>
                            <label className="form-label">From Name</label>
                            <input className="form-input" placeholder="UtaraCreative" value={settings.smtpFrom || ''} onChange={e => set('smtpFrom', e.target.value)} />
                        </div>
                        <div className="form-group">
                            <label className="form-label">Template Email (HTML)</label>
                            <textarea
                                className="form-textarea"
                                style={{ minHeight: 220, fontFamily: 'monospace', fontSize: '.8rem' }}
                                placeholder="Kosongkan untuk menggunakan template default. Variabel: {{name}}, {{email}}, {{orderId}}, {{amount}}, {{productButtonsBlock}}"
                                value={settings.emailTemplate || ''}
                                onChange={e => set('emailTemplate', e.target.value)}
                            />
                            <p style={{ fontSize: '.75rem', color: 'var(--muted)', marginTop: 4 }}>
                                Variabel: <code>{'{{name}}'}</code>, <code>{'{{email}}'}</code>, <code>{'{{orderId}}'}</code>, <code>{'{{amount}}'}</code>, <code>{'{{productButtonsBlock}}'}</code>
                            </p>
                        </div>
                        <div style={{ background: '#eef0ff', borderRadius: 12, padding: '12px 16px', fontSize: '.82rem', color: '#3a3abf', marginBottom: 16 }}>
                            💡 Untuk Gmail: aktifkan 2FA dan gunakan <strong>App Password</strong> (bukan password biasa). Port: 587 (TLS) atau 465 (SSL).
                        </div>

                        <div style={{ display: 'flex', gap: 12, marginTop: 24, borderTop: '2px solid rgba(0,0,0,.05)', paddingTop: 20 }}>
                            <button className="btn-save" onClick={handleSave} style={{ height: 44, padding: '0 24px', flex: 1 }} disabled={saving}>
                                {saving ? 'Menyimpan...' : '💾 Simpan Perubahan'}
                            </button>
                            <button onClick={handleTestEmail} disabled={testingEmail} style={{
                                height: 44, padding: '0 24px', borderRadius: 100, border: 'none', background: '#3a3abf', color: '#fff', fontWeight: 700, cursor: 'pointer', flexShrink: 0
                            }}>
                                {testingEmail ? '⏳ Mengirim...' : '✉️ Test Kirim Email'}
                            </button>
                        </div>
                    </div>
                )}

                {/* === VIDEO BUKTI TAB === */}
                {tab === 3 && (
                    <div>
                        <h3 style={{ fontFamily: 'Nunito', fontWeight: 800, marginBottom: 6 }}>🎬 Video Bukti Hasil</h3>
                        <p style={{ color: 'var(--muted)', fontSize: '.88rem', marginBottom: 24 }}>
                            Masukkan link video YouTube (format embed/shorts) atau direct MP4 untuk ditampilkan di halaman utama. Kosongkan jika ingin memakai video default.
                        </p>
                        <div className="form-group" style={{ marginBottom: 24, paddingBottom: 20, borderBottom: '1px solid rgba(0,0,0,.06)' }}>
                            <label className="form-label">Video 1 (Kiri) - URL Video</label>
                            <input className="form-input" placeholder="https://youtube.com/embed/... atau https://instagram.com/reel/..." value={settings.video1Url || ''} onChange={e => set('video1Url', e.target.value)} />
                            <label className="form-label" style={{ marginTop: 10 }}>Video 1 - Thumbnail (opsional, untuk Instagram Reels)</label>
                            <input className="form-input" placeholder="https://link-gambar-thumbnail.jpg" value={settings.video1Thumb || ''} onChange={e => set('video1Thumb', e.target.value)} />
                            <p style={{ fontSize: '.75rem', color: 'var(--muted)', marginTop: 4 }}>Screenshot reels kamu, upload ke imgbb.com atau cloudinary dan paste linknya di sini.</p>
                        </div>
                        <div className="form-group" style={{ marginBottom: 24, paddingBottom: 20, borderBottom: '1px solid rgba(0,0,0,.06)' }}>
                            <label className="form-label">Video 2 (Tengah) - URL Video</label>
                            <input className="form-input" placeholder="https://youtube.com/embed/... atau https://instagram.com/reel/..." value={settings.video2Url || ''} onChange={e => set('video2Url', e.target.value)} />
                            <label className="form-label" style={{ marginTop: 10 }}>Video 2 - Thumbnail (opsional, untuk Instagram Reels)</label>
                            <input className="form-input" placeholder="https://link-gambar-thumbnail.jpg" value={settings.video2Thumb || ''} onChange={e => set('video2Thumb', e.target.value)} />
                        </div>
                        <div className="form-group">
                            <label className="form-label">Video 3 (Kanan) - URL Video</label>
                            <input className="form-input" placeholder="https://youtube.com/embed/... atau https://instagram.com/reel/..." value={settings.video3Url || ''} onChange={e => set('video3Url', e.target.value)} />
                            <label className="form-label" style={{ marginTop: 10 }}>Video 3 - Thumbnail (opsional, untuk Instagram Reels)</label>
                            <input className="form-input" placeholder="https://link-gambar-thumbnail.jpg" value={settings.video3Thumb || ''} onChange={e => set('video3Thumb', e.target.value)} />
                        </div>
                    </div>
                )}

                {/* === NOTIF TAB === */}
                {tab === 4 && (
                    <div>
                        <h3 style={{ fontFamily: 'Nunito', fontWeight: 800, marginBottom: 6 }}>🔔 Notifikasi & WhatsApp CS</h3>
                        <p style={{ color: 'var(--muted)', fontSize: '.88rem', marginBottom: 24 }}>
                            Atur notifikasi Telegram untuk order baru dan WhatsApp Admin untuk dihubungi customer.
                        </p>

                        <div className="form-group" style={{ marginBottom: 24, paddingBottom: 20, borderBottom: '1px solid rgba(0,0,0,.06)' }}>
                            <label className="form-label">Nomor WhatsApp Admin (CS)</label>
                            <input className="form-input" placeholder="contoh: 6281234567890" value={settings.waAdmin || ''} onChange={e => set('waAdmin', e.target.value)} />
                            <p style={{ fontSize: '.75rem', color: 'var(--muted)', marginTop: 4 }}>Gunakan format 628... tanpa spasi/plus (+) untuk link tombol homepage & konfirmasi.</p>
                        </div>

                        <p style={{ fontWeight: 700, fontSize: '.82rem', color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '.07em', marginBottom: 12 }}>Auto-Reject</p>

                        <div className="form-group" style={{ marginBottom: 24, paddingBottom: 20, borderBottom: '1px solid rgba(0,0,0,.06)' }}>
                            <label className="form-label">Batas Waktu Tunggu Pembayaran (Hari)</label>
                            <input className="form-input" type="number" min="1" placeholder="3 (Default)" value={settings.autoRejectDays || ''} onChange={e => set('autoRejectDays', e.target.value)} />
                            <p style={{ fontSize: '.75rem', color: 'var(--muted)', marginTop: 4 }}>Sistem otomatis membatalkan pesanan 'Pending' jika tidak ada konfirmasi pelunasan lewat dari batas jumlah hari ini. (Default: 3 Hari)</p>
                        </div>

                        <p style={{ fontWeight: 700, fontSize: '.82rem', color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '.07em', marginBottom: 12 }}>Notifikasi Telegram</p>

                        <div className="form-group" style={{ marginBottom: 20 }}>
                            <label className="form-label">Telegram Bot Token</label>
                            <input className="form-input" type="password" placeholder="contoh: 1234567890:AAHxxxx..." value={settings.telegramBotToken || ''} onChange={e => set('telegramBotToken', e.target.value)} />
                            <p style={{ fontSize: '.75rem', color: 'var(--muted)', marginTop: 4 }}>Dapatkan dari <a href="https://t.me/BotFather" target="_blank" rel="noreferrer" style={{ color: '#3a3abf', fontWeight: 600 }}>@BotFather</a></p>
                        </div>

                        <div className="form-group">
                            <label className="form-label">Telegram Chat ID (Owner/Grup)</label>
                            <input className="form-input" placeholder="contoh: 987654321 atau -100123456789" value={settings.telegramChatId || ''} onChange={e => set('telegramChatId', e.target.value)} />
                            <p style={{ fontSize: '.75rem', color: 'var(--muted)', marginTop: 4 }}>Dapatkan dari <a href="https://t.me/userinfobot" target="_blank" rel="noreferrer" style={{ color: '#3a3abf', fontWeight: 600 }}>@userinfobot</a></p>
                        </div>

                        <div style={{ marginTop: 16 }}>
                            <button onClick={handleTestTelegram} disabled={testingTelegram} className="btn-clay btn-secondary" style={{ padding: '8px 16px', fontSize: '.85rem' }}>
                                {testingTelegram ? '⏳ Mengirim...' : '🚀 Test Kirim Notif - Bot 1'}
                            </button>
                        </div>

                        <div style={{ background: '#f0f4ff', borderRadius: 12, padding: '14px 16px', marginTop: 14, fontSize: '.82rem', color: '#3a3abf', lineHeight: 1.6 }}>
                            💡 <strong>Cara Setting:</strong><br />
                            1. Buat bot di @BotFather dan copy tokennya.<br />
                            2. <strong>PENTING:</strong> Chat bot kamu dan klik /start (agar bot bisa mengirim pesan ke kamu).<br />
                            3. Cari tahu Chat ID kamu via @userinfobot dan masukkan di atas.
                        </div>

                        {/* === BOT TELEGRAM KEDUA === */}
                        <div style={{ marginTop: 28, paddingTop: 24, borderTop: '2px dashed rgba(0,0,0,.08)' }}>
                            <p style={{ fontWeight: 700, fontSize: '.82rem', color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '.07em', marginBottom: 12 }}>Notifikasi Telegram — Bot Kedua (Opsional)</p>
                            <p style={{ color: 'var(--muted)', fontSize: '.83rem', marginBottom: 16 }}>Tambahkan bot kedua untuk mengirim notifikasi ke akun atau grup Telegram lain secara bersamaan.</p>

                            <div className="form-group" style={{ marginBottom: 20 }}>
                                <label className="form-label">Telegram Bot Token (Bot 2)</label>
                                <input className="form-input" type="password" placeholder="contoh: 9876543210:BBHxxxx..." value={settings.telegramBotToken2 || ''} onChange={e => set('telegramBotToken2', e.target.value)} />
                                <p style={{ fontSize: '.75rem', color: 'var(--muted)', marginTop: 4 }}>Buat bot baru di <a href="https://t.me/BotFather" target="_blank" rel="noreferrer" style={{ color: '#3a3abf', fontWeight: 600 }}>@BotFather</a></p>
                            </div>

                            <div className="form-group">
                                <label className="form-label">Telegram Chat ID (Owner/Grup — Bot 2)</label>
                                <input className="form-input" placeholder="contoh: 111222333 atau -100987654321" value={settings.telegramChatId2 || ''} onChange={e => set('telegramChatId2', e.target.value)} />
                                <p style={{ fontSize: '.75rem', color: 'var(--muted)', marginTop: 4 }}>Dapatkan dari <a href="https://t.me/userinfobot" target="_blank" rel="noreferrer" style={{ color: '#3a3abf', fontWeight: 600 }}>@userinfobot</a></p>
                            </div>

                            <div style={{ marginTop: 16 }}>
                                <button onClick={handleTestTelegram2} disabled={testingTelegram2} className="btn-clay btn-secondary" style={{ padding: '8px 16px', fontSize: '.85rem' }}>
                                    {testingTelegram2 ? '⏳ Mengirim...' : '🚀 Test Kirim Notif - Bot 2'}
                                </button>
                            </div>

                            <div style={{ background: '#f5f0ff', borderRadius: 12, padding: '14px 16px', marginTop: 14, fontSize: '.82rem', color: '#5a3abf', lineHeight: 1.6 }}>
                                💡 Bot kedua akan menerima notifikasi yang <strong>sama persis</strong> dengan bot pertama — order baru, upload bukti, dan approval.
                            </div>
                        </div>
                    </div>
                )}

                {/* === PRODUCT LINK TAB === */}
                {tab === 5 && (
                    <div>
                        <h3 style={{ fontFamily: 'Nunito', fontWeight: 800, marginBottom: 6 }}>Produk & Harga</h3>
                        <p style={{ color: 'var(--muted)', fontSize: '.88rem', marginBottom: 24 }}>
                            Semua pengaturan produk, harga, dan seat yang akan tampil di halaman utama.
                        </p>

                        <p style={{ fontWeight: 700, fontSize: '.82rem', color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '.07em', marginBottom: 12 }}>Identitas Produk</p>
                        <div className="form-group">
                            <label className="form-label">Nama Kelas</label>
                            <input className="form-input" placeholder="Kelas AI Konten Viral + FB PRO" value={settings.namaKelas || ''} onChange={e => set('namaKelas', e.target.value)} />
                        </div>
                        <div className="form-group" style={{ marginBottom: 24, paddingBottom: 20, borderBottom: '1px solid rgba(0,0,0,.06)' }}>
                            <label className="form-label">Badge Text (di atas harga)</label>
                            <input className="form-input" placeholder="🔥 Early Bird - Hemat 60%" value={settings.badgeText || ''} onChange={e => set('badgeText', e.target.value)} />
                            <p style={{ fontSize: '.75rem', color: 'var(--muted)', marginTop: 4 }}>Contoh: "Early Bird - Hemat 60%"</p>
                        </div>

                        <p style={{ fontWeight: 700, fontSize: '.82rem', color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '.07em', marginBottom: 12 }}>Harga</p>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 24, paddingBottom: 20, borderBottom: '1px solid rgba(0,0,0,.06)' }}>
                            <div className="form-group">
                                <label className="form-label">Harga Asli (Dicoret)</label>
                                <input className="form-input" placeholder="997000" type="number" value={settings.hargaAsli || ''} onChange={e => set('hargaAsli', e.target.value)} />
                                <p style={{ fontSize: '.75rem', color: 'var(--muted)', marginTop: 4 }}>Angka saja, tanpa Rp atau titik</p>
                            </div>
                            <div className="form-group">
                                <label className="form-label">Harga Promo</label>
                                <input className="form-input" placeholder="99000" type="number" value={settings.hargaPromo || ''} onChange={e => set('hargaPromo', e.target.value)} />
                                <p style={{ fontSize: '.75rem', color: 'var(--muted)', marginTop: 4 }}>Yang tampil & dipakai saat checkout</p>
                            </div>
                        </div>

                        <p style={{ fontWeight: 700, fontSize: '.82rem', color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '.07em', marginBottom: 12 }}>Seat</p>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 24, paddingBottom: 20, borderBottom: '1px solid rgba(0,0,0,.06)' }}>
                            <div className="form-group">
                                <label className="form-label">Seat Tersisa</label>
                                <input className="form-input" placeholder="23" type="number" value={settings.seatTersisa || ''} onChange={e => set('seatTersisa', e.target.value)} />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Total Seat</label>
                                <input className="form-input" placeholder="50" type="number" value={settings.seatTotal || ''} onChange={e => set('seatTotal', e.target.value)} />
                            </div>
                        </div>

                        <p style={{ fontWeight: 700, fontSize: '.82rem', color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '.07em', marginBottom: 12 }}>Link Akses Produk (Bisa Lebih Dari 1)</p>

                        {(() => {
                            // Parse the existing links or start with an empty array
                            let links = [];
                            try {
                                const parsed = settings.productLink ? JSON.parse(settings.productLink) : [{ name: '', url: '' }];
                                if (Array.isArray(parsed)) {
                                    links = parsed.map(item => typeof item === 'string' ? { name: '', url: item } : item);
                                } else {
                                    links = [{ name: '', url: settings.productLink }];
                                }
                            } catch {
                                links = settings.productLink ? [{ name: '', url: settings.productLink }] : [{ name: '', url: '' }];
                            }
                            if (links.length === 0) links = [{ name: '', url: '' }];

                            const updateLink = (index, value) => {
                                const newLinks = [...links];
                                newLinks[index] = value;
                                set('productLink', JSON.stringify(newLinks));
                            };

                            const addLink = () => {
                                set('productLink', JSON.stringify([...links, { name: '', url: '' }]));
                            };

                            const removeLink = (index) => {
                                const newLinks = links.filter((_, i) => i !== index);
                                if (newLinks.length === 0) newLinks.push({ name: '', url: '' });
                                set('productLink', JSON.stringify(newLinks));
                            };

                            return (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 16 }}>
                                    {links.map((link, i) => (
                                        <div key={i} style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                                            <input
                                                className="form-input"
                                                type="text"
                                                placeholder="Nama Tombol (misal: Video 1)"
                                                value={link.name || ''}
                                                onChange={e => updateLink(i, { ...link, name: e.target.value })}
                                                style={{ flex: 1, minWidth: '150px' }}
                                            />
                                            <input
                                                className="form-input"
                                                type="url"
                                                placeholder="https://notion.so/... atau https://teachable.com/..."
                                                value={link.url || ''}
                                                onChange={e => updateLink(i, { ...link, url: e.target.value })}
                                                style={{ flex: 2, minWidth: '250px' }}
                                            />
                                            <button
                                                onClick={() => removeLink(i)}
                                                style={{ background: '#ffeded', color: '#e74c3c', border: 'none', borderRadius: 12, padding: '0 16px', fontWeight: 'bold', cursor: 'pointer', flexShrink: 0 }}
                                            >
                                                Hapus
                                            </button>
                                        </div>
                                    ))}
                                    <button
                                        onClick={addLink}
                                        style={{ background: '#f8f8f8', color: '#555', border: '2px dashed #ddd', borderRadius: 12, padding: '10px', fontWeight: 'bold', cursor: 'pointer', marginTop: 4 }}
                                    >
                                        ➕ Tambah Link Produk Lain
                                    </button>
                                </div>
                            );
                        })()}

                        <p style={{ fontSize: '.75rem', color: 'var(--muted)', marginTop: -6, marginBottom: 12 }}>Link ini akan <strong>dikirim ke email buyer</strong> setelah pembayaran diapprove. Bisa Teachable, Notion, Google Drive, dll.</p>

                        <div style={{ background: '#e8f8ee', borderRadius: 12, padding: '12px 16px', fontSize: '.83rem', color: '#1a6a40' }}>
                            Pastikan link dapat diakses oleh siapapun, atau sudah dikonfigurasi akses untuk email buyer.
                        </div>
                    </div>
                )}


                {/* === BANK TAB === */}
                {tab === 6 && (
                    <div>
                        <h3 style={{ fontFamily: 'Nunito', fontWeight: 800, marginBottom: 6 }}>🏦 Kelola Bank Transfer</h3>
                        <p style={{ color: 'var(--muted)', fontSize: '.88rem', marginBottom: 24 }}>
                            Bank aktif akan ditampilkan di halaman checkout. Tambah, nonaktifkan, atau hapus rekening bank.
                        </p>

                        {/* Add bank form */}
                        <div style={{ background: '#fff8e6', border: '2px solid rgba(255,159,67,.2)', borderRadius: 18, padding: '20px', marginBottom: 24 }}>
                            <p style={{ fontWeight: 800, fontSize: '.9rem', marginBottom: 14 }}>➕ Tambah Bank Baru</p>
                            <form onSubmit={handleAddBank}>
                                <div style={{ display: 'grid', gridTemplateColumns: '60px 1fr', gap: 10, marginBottom: 10 }}>
                                    <div>
                                        <label className="form-label" style={{ fontSize: '.75rem' }}>Emoji</label>
                                        <input className="form-input" value={bankForm.logoEmoji} onChange={e => setBankForm({ ...bankForm, logoEmoji: e.target.value })} style={{ textAlign: 'center', fontSize: '1.3rem', padding: '10px 8px' }} />
                                    </div>
                                    <div>
                                        <label className="form-label" style={{ fontSize: '.75rem' }}>Nama Bank *</label>
                                        <input className="form-input" placeholder="BCA / BRI / Mandiri / BNI" value={bankForm.bankName} onChange={e => setBankForm({ ...bankForm, bankName: e.target.value })} />
                                    </div>
                                </div>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 14 }}>
                                    <div>
                                        <label className="form-label" style={{ fontSize: '.75rem' }}>No. Rekening *</label>
                                        <input className="form-input" placeholder="1234567890" value={bankForm.accountNumber} onChange={e => setBankForm({ ...bankForm, accountNumber: e.target.value })} />
                                    </div>
                                    <div>
                                        <label className="form-label" style={{ fontSize: '.75rem' }}>Atas Nama *</label>
                                        <input className="form-input" placeholder="Nama Pemilik Rekening" value={bankForm.accountHolder} onChange={e => setBankForm({ ...bankForm, accountHolder: e.target.value })} />
                                    </div>
                                </div>
                                <button type="submit" className="action-btn action-approve" style={{ padding: '12px 20px', fontSize: '.9rem', width: '100%', marginTop: 8 }} disabled={addingBank}>
                                    {addingBank ? '⏳ Menyimpan...' : '💾 Simpan Rekening Ini'}
                                </button>
                            </form>
                        </div>

                        {/* Bank list */}
                        <div style={{ display: 'grid', gap: 10 }}>
                            {banks.length === 0 && !dbError && <p style={{ color: 'var(--muted)', textAlign: 'center', padding: 24, background: 'var(--bg)', borderRadius: 14 }}>Belum ada bank terdaftar. Tambah bank di atas.</p>}
                            {banks.map(b => (
                                <div key={b._id} style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '16px 20px', background: b.isActive ? 'linear-gradient(135deg, #f0fff4, #e8f8ee)' : '#f8f8f8', border: `2px solid ${b.isActive ? 'rgba(107,203,119,.35)' : 'rgba(0,0,0,.07)'}`, borderRadius: 18, transition: 'all .25s', boxShadow: b.isActive ? '0 3px 0 rgba(107,203,119,.15)' : '0 2px 0 rgba(0,0,0,.05)' }}>
                                    <div style={{ width: 48, height: 48, borderRadius: 14, background: b.isActive ? 'rgba(107,203,119,.15)' : 'rgba(0,0,0,.05)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.7rem', flexShrink: 0 }}>{b.logoEmoji || '🏦'}</div>
                                    <div style={{ flex: 1 }}>
                                        <div style={{ fontWeight: 800, fontSize: '.95rem', display: 'flex', alignItems: 'center', gap: 8, marginBottom: 3 }}>
                                            {b.bankName}
                                            <span style={{ fontSize: '.68rem', padding: '2px 9px', borderRadius: 100, background: b.isActive ? '#e8f8ee' : '#f0f0f0', color: b.isActive ? '#1a7a40' : '#888', fontWeight: 800, border: `1px solid ${b.isActive ? 'rgba(107,203,119,.3)' : 'rgba(0,0,0,.08)'}` }}>
                                                {b.isActive ? '✅ Aktif' : '⛔ Nonaktif'}
                                            </span>
                                        </div>
                                        <div style={{ fontSize: '.83rem', color: 'var(--muted)', fontFamily: 'monospace', letterSpacing: '.03em' }}>{b.accountNumber} · {b.accountHolder}</div>
                                    </div>
                                    <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
                                        <button className={`action-btn ${b.isActive ? 'action-reject' : 'action-approve'}`} onClick={() => handleToggleBank(b._id, b.isActive)} style={{ fontSize: '.78rem' }}>
                                            {b.isActive ? '⛔ Nonaktif' : '✅ Aktifkan'}
                                        </button>
                                        <button className="action-btn action-delete" onClick={() => handleDeleteBank(b._id)} title="Hapus bank">🗑️</button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>

            {/* Toast */}
            {toast && (
                <div style={{ position: 'fixed', bottom: 28, right: 28, background: toastType === 'err' ? '#9b2020' : '#1a1a2e', color: '#fff', padding: '14px 22px', borderRadius: 16, fontWeight: 700, fontSize: '.9rem', boxShadow: '0 8px 32px rgba(0,0,0,.3)', zIndex: 9999, animation: 'adminSpin 0s', display: 'flex', alignItems: 'center', gap: 8 }}>
                    {toast}
                </div>
            )}
            <style>{`@keyframes adminSpin { to { transform: rotate(360deg); } }`}</style>
        </>
    );
}
