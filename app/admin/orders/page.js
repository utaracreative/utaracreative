'use client';
import { useEffect, useState, useRef } from 'react';

const STATUS_OPTIONS = ['all', 'pending', 'approved', 'rejected'];

export default function AdminOrdersPage() {
    const [orders, setOrders] = useState([]);
    const [total, setTotal] = useState(0);
    const [status, setStatus] = useState('all');
    const [page, setPage] = useState(1);
    const [loading, setLoading] = useState(true);
    const [selected, setSelected] = useState([]);
    const [bulkLoading, setBulkLoading] = useState(false);
    const [modal, setModal] = useState(null);
    const [resendEmail, setResendEmail] = useState('');
    const [resendLoading, setResendLoading] = useState(false);
    const [toast, setToast] = useState('');
    const [search, setSearch] = useState('');
    const [searchInput, setSearchInput] = useState('');
    const debounceRef = useRef(null);
    const [confirmApprove, setConfirmApprove] = useState(null);
    const [approveLoading, setApproveLoading] = useState(false);
    const [editPhone, setEditPhone] = useState(false);
    const [editPhoneVal, setEditPhoneVal] = useState('');
    const [adminUploading, setAdminUploading] = useState(false);

    const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(''), 3000); };

    const handleAdminUploadProof = async (e) => {
        const file = e.target.files?.[0];
        if (!file || !modal) return;
        setAdminUploading(true);
        try {
            // Upload file
            const fd = new FormData();
            fd.append('file', file);
            const uploadRes = await fetch('/api/upload', { method: 'POST', body: fd });
            const uploadData = await uploadRes.json();
            if (!uploadRes.ok) throw new Error(uploadData.error || 'Gagal upload');

            // Update order
            const patchRes = await fetch(`/api/orders/${modal._id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ paymentProofUrl: uploadData.url }),
            });
            if (patchRes.ok) {
                showToast('✅ Bukti transfer berhasil diupload!');
                setModal(prev => ({ ...prev, paymentProofUrl: uploadData.url }));
                fetchOrders();
            } else {
                showToast('⚠️ Gagal menyimpan bukti.');
            }
        } catch (err) {
            showToast('⚠️ ' + (err.message || 'Gagal upload, coba lagi.'));
        }
        setAdminUploading(false);
        e.target.value = ''; // reset input
    };

    const savePhone = async () => {
        if (!editPhoneVal.trim()) return;
        try {
            const res = await fetch(`/api/orders/${modal._id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ phone: editPhoneVal.trim() }),
            });
            if (res.ok) {
                showToast('✅ Nomor WA berhasil diperbarui!');
                setModal(prev => ({ ...prev, phone: editPhoneVal.trim() }));
                setEditPhone(false);
                fetchOrders();
            } else {
                showToast('⚠️ Gagal simpan, coba lagi.');
            }
        } catch {
            showToast('⚠️ Koneksi gagal.');
        }
    };

    // Debounce search input
    const handleSearchInput = (val) => {
        setSearchInput(val);
        clearTimeout(debounceRef.current);
        debounceRef.current = setTimeout(() => { setSearch(val); setPage(1); }, 400);
    };

    const handleExport = () => {
        window.open(`/api/orders/export?status=${status}${search ? `&q=${encodeURIComponent(search)}` : ''}`, '_blank');
    };

    const fetchOrders = async () => {
        setLoading(true);
        try {
            let url = `/api/orders?status=${status}&page=${page}&limit=20`;
            if (search) url += `&q=${encodeURIComponent(search)}`;
            const res = await fetch(url);
            if (res.status === 401) { window.location.href = '/admin/login'; return; }
            const data = await res.json();
            setOrders(data.orders || []);
            setTotal(data.total || 0);
        } catch { }
        setLoading(false);
    };

    useEffect(() => { setSelected([]); fetchOrders(); }, [status, page, search]);

    const handleApprove = (order) => {
        setConfirmApprove(order);
    };

    const doApprove = async () => {
        if (!confirmApprove) return;
        setApproveLoading(true);
        try {
            const res = await fetch(`/api/orders/${confirmApprove._id}/approve`, { method: 'POST' });
            const data = await res.json();
            if (res.ok && data.success) {
                if (data.emailWarning) {
                    showToast('✅ Order diapprove! ⚠️ Email GAGAL terkirim — kirim ulang manual.');
                } else {
                    showToast('✅ Order diapprove! Email & akses terkirim ke buyer.');
                }
            } else {
                showToast('⚠️ Approve gagal: ' + (data.error || 'Coba lagi'));
            }
        } catch (e) {
            showToast('⚠️ Koneksi gagal, coba lagi.');
        }
        setApproveLoading(false);
        setConfirmApprove(null);
        fetchOrders();
    };

    const handleReject = async (id, name) => {
        if (!confirm(`Yakin reject order dari ${name || 'buyer ini'}? Email notifikasi akan dikirim.`)) return;
        const res = await fetch(`/api/orders/${id}/reject`, { method: 'POST' });
        if (res.ok) showToast('❌ Order ditolak. Email dikirim ke buyer.');
        else showToast('⚠️ Gagal reject, coba lagi.');
        fetchOrders();
    };

    const handleDelete = async (id) => {
        if (!confirm('Yakin hapus order ini?')) return;
        await fetch(`/api/orders/${id}`, { method: 'DELETE' });
        showToast('🗑️ Order dihapus.'); fetchOrders();
    };

    const handleBulk = async (action) => {
        if (!selected.length) return;
        if (!confirm(`${action.toUpperCase()} ${selected.length} order?`)) return;
        setBulkLoading(true);
        try {
            const res = await fetch('/api/orders/bulk', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ action, ids: selected }),
            });
            const data = await res.json();
            showToast(`✅ Berhasil: ${data.success} order`);
            setSelected([]); fetchOrders();
        } catch { }
        setBulkLoading(false);
    };

    const handleResendEmail = async () => {
        setResendLoading(true);
        try {
            const res = await fetch(`/api/orders/${modal._id}/resend-email`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email: resendEmail || modal.email }),
            });
            const d = await res.json();
            if (d.success) showToast('📧 Email berhasil dikirim!');
            else showToast('⚠️ Gagal kirim email: ' + d.error);
        } catch { }
        setResendLoading(false);
    };

    const handleWA = async (order, isReminder = false) => {
        let phone = String(order.phone || '').replace(/\D/g, '');
        if (phone.startsWith('0')) phone = '62' + phone.substring(1);
        let msg = '';
        if (order.status === 'pending') {
            if (isReminder) {
                const reminderMessages = [
                    `Halo kak ${order.name} 👋,\n\nSekadar mengingatkan ya kak, pesanan kakak saat ini masih *Pending* menunggu pembayaran sebesar *Rp ${order.totalAmount?.toLocaleString('id-ID')}*.\n\nJika kakak sudah melakukan transfer ke rekening:\nBank: ${order.bankName}\nNo. Rek: ${order.bankNumber}\nA.N: ${order.bankHolder}\n\nMohon segera kirimkan bukti pembayarannya ke pesan ini agar aksesnya bisa langsung kami proses. Terima kasih! 🙏`,

                    `Ping! Halo kak ${order.name},\n\nKami cek di sistem belum ada konfirmasi pembayaran untuk pesanan kakak senilai *Rp ${order.totalAmount?.toLocaleString('id-ID')}*.\n\nBarangkali kakak sudah transfer, boleh kirimkan bukti transfernya ke pesan ini ya kak? Agar pesanan kakak bisa segera kami aktifkan. 😊\n\nBank: ${order.bankName}\nAtas Nama: ${order.bankHolder}`,

                    `Selamat pagi/siang/sore kak ${order.name},\n\nMengingatkan kembali untuk menyelesaikan pembayaran pesanan sebesar *Rp ${order.totalAmount?.toLocaleString('id-ID')}* ya kak. Akses materi saat ini masih tertahan karena menunggu konfirmasi pembayaran.\n\nJika sudah transfer, langsung konfirmasi ke sini saja ya. Terima kasih banyak kak! ✨`
                ];
                msg = reminderMessages[Math.floor(Math.random() * reminderMessages.length)];
            } else {
                const pendingMessages = [
                    `Halo kak ${order.name},\n\nKami melihat ada pesanan baru atas nama kakak. Mohon segera selesaikan pembayaran sebesar *Rp ${order.totalAmount?.toLocaleString('id-ID')}* ke rekening:\n\nBank: ${order.bankName}\nNo. Rek: ${order.bankNumber}\nA.N: ${order.bankHolder}\n\nAgar akses bisa langsung kami kirimkan. Ditunggu bukti transfernya ya kak! 🙏\n\nTerima kasih.`,

                    `Selamat pagi/siang/sore kak ${order.name}! 👋\n\nPesanan kakak sudah masuk di sistem kami. Untuk memprosesnya, silakan lakukan transfer senilai *Rp ${order.totalAmount?.toLocaleString('id-ID')}* ke:\n\n💳 ${order.bankName}\n🔢 ${order.bankNumber}\n👤 ${order.bankHolder}\n\nKalau sudah transfer, boleh minta tolong kirimkan buktinya ke sini ya kak. Terima kasih banyak!`,

                    `Halo kak ${order.name},\n\nTerima kasih sudah order! Pesanan kakak sedang menunggu pembayaran sebesar *Rp ${order.totalAmount?.toLocaleString('id-ID')}*.\n\nSilakan transfer ke rekening berikut:\nBank: ${order.bankName}\nRekening: ${order.bankNumber}\nAtas Nama: ${order.bankHolder}\n\nJika kakak butuh bantuan atau sudah melakukan transfer, silakan balas pesan ini ya. Semoga harinya menyenangkan! ✨`
                ];
                msg = pendingMessages[Math.floor(Math.random() * pendingMessages.length)];
            }

        } else if (order.status === 'approved') {
            msg = `Halo kak ${order.name},\n\nTerima kasih! Pembayaran kakak sudah kami terima dan pesanan telah berhasil diproses. Detail akses telah dikirimkan ke email *${order.email}*.\n\nJika ada kesulitan atau pertanyaan lebih lanjut, silakan balas pesan ini.\n\nSalam`;
        } else {
            msg = `Halo kak ${order.name}, mengenai pesanan kakak...`;
        }
        window.open(`https://wa.me/${phone}?text=${encodeURIComponent(msg)}`, '_blank');
        // Simpan status FU ke database agar sinkron di semua device
        try {
            await fetch(`/api/orders/${order._id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ fuForStatus: order.status }),
            });
            fetchOrders();
        } catch { }
    };

    const toggleSelect = (id) => setSelected(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
    const toggleAll = () => setSelected(selected.length === orders.length ? [] : orders.map(o => o._id));

    const fmtDate = d => d ? new Date(d).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: '2-digit', hour: '2-digit', minute: '2-digit' }) : '-';

    return (
        <>
            <div className="admin-header">
                <div>
                    <div className="admin-title">Orders</div>
                    <div className="admin-subtitle">Total {total} order</div>
                </div>
                <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                    <button
                        onClick={fetchOrders}
                        disabled={loading}
                        style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 20px', background: '#fff', color: 'var(--clay-blue)', border: '2px solid rgba(0,0,0,.08)', borderRadius: 100, fontWeight: 800, fontSize: '.85rem', cursor: loading ? 'not-allowed' : 'pointer', boxShadow: '0 2px 8px rgba(0,0,0,.04)', transition: 'all .2s', fontFamily: 'inherit' }}
                        onMouseEnter={e => { if(!loading) e.currentTarget.style.borderColor = 'var(--clay-blue)'; }}
                        onMouseLeave={e => { if(!loading) e.currentTarget.style.borderColor = 'rgba(0,0,0,.08)'; }}
                    >
                        {loading ? '⏳ Loading...' : '🔄 Refresh Data'}
                    </button>
                    <button
                        onClick={handleExport}
                        style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 20px', background: 'linear-gradient(135deg, #20c997, #6bcb77)', color: '#fff', border: 'none', borderRadius: 100, fontWeight: 800, fontSize: '.85rem', cursor: 'pointer', boxShadow: '0 4px 0 #0f7a50, 0 6px 16px rgba(32,201,151,.3)', transition: 'transform .2s, box-shadow .2s', fontFamily: 'inherit' }}
                        onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 6px 0 #0f7a50, 0 10px 24px rgba(32,201,151,.35)'; }}
                        onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = '0 4px 0 #0f7a50, 0 6px 16px rgba(32,201,151,.3)'; }}
                    >
                        📥 Export CSV
                    </button>
                </div>
            </div>

            {/* Search Bar */}
            <div style={{ marginBottom: 16 }}>
                <input
                    type="text"
                    value={searchInput}
                    onChange={e => handleSearchInput(e.target.value)}
                    placeholder="🔍  Cari nama, email, atau nomor WA..."
                    style={{
                        width: '100%', padding: '11px 18px', borderRadius: 14, border: '2px solid rgba(0,0,0,.08)',
                        fontFamily: 'inherit', fontSize: '.9rem', fontWeight: 500, background: '#fff',
                        boxShadow: '0 2px 8px rgba(0,0,0,.04)', outline: 'none', boxSizing: 'border-box',
                        transition: 'border-color .2s',
                    }}
                    onFocus={e => e.target.style.borderColor = 'var(--clay-orange)'}
                    onBlur={e => e.target.style.borderColor = 'rgba(0,0,0,.08)'}
                />
            </div>

            {/* Filters */}
            <div style={{ display: 'flex', gap: 8, marginBottom: 16, flexWrap: 'wrap' }}>
                {STATUS_OPTIONS.map(s => (
                    <button
                        key={s}
                        onClick={() => { setStatus(s); setPage(1); }}
                        style={{
                            padding: '8px 18px', borderRadius: 100, border: '2px solid', cursor: 'pointer',
                            fontFamily: 'inherit', fontWeight: 700, fontSize: '.82rem',
                            background: status === s ? 'var(--clay-orange)' : '#fff',
                            color: status === s ? '#fff' : 'var(--muted)',
                            borderColor: status === s ? 'var(--clay-orange)' : 'rgba(0,0,0,.08)',
                            boxShadow: status === s ? '0 3px 0 rgba(255,159,67,.3)' : '0 2px 0 rgba(0,0,0,.06)',
                        }}
                    >
                        {s === 'all' ? 'Semua' : s.charAt(0).toUpperCase() + s.slice(1)}
                    </button>
                ))}
            </div>

            {/* Bulk Actions */}
            {selected.length > 0 && (
                <div style={{ display: 'flex', gap: 8, marginBottom: 12, padding: '12px 16px', background: '#fff', borderRadius: 14, border: '2px solid rgba(77,150,255,.2)', alignItems: 'center', flexWrap: 'wrap' }}>
                    <span style={{ fontWeight: 700, fontSize: '.88rem', color: 'var(--clay-blue)' }}>🔲 {selected.length} dipilih</span>
                    <button className="action-btn action-approve" onClick={() => handleBulk('approve')} disabled={bulkLoading}>✅ Approve Semua</button>
                    <button className="action-btn action-reject" onClick={() => handleBulk('reject')} disabled={bulkLoading}>❌ Reject Semua</button>

                    {/* Bulk WA Follow Up untuk order Pending yang dipilih */}
                    <button
                        className="action-btn"
                        onClick={() => {
                            const pendingOrders = orders.filter(o => selected.includes(o._id) && o.status === 'pending');
                            if (pendingOrders.length === 0) {
                                alert('Tidak ada order berstatus Pending di antara yang dipilih.');
                                return;
                            }
                            if (confirm(`Buka WhatsApp untuk MENGINGATKAN kembali ${pendingOrders.length} order pending?`)) {
                                pendingOrders.forEach(o => handleWA(o, true));
                            }
                        }}
                        style={{ background: '#e8f5e9', color: '#2e7d32', border: '1px solid rgba(46,125,50,.2)' }}
                    >
                        🔔 Remind WA
                    </button>

                    <button className="action-btn action-delete" onClick={() => handleBulk('delete')} disabled={bulkLoading}>🗑️ Hapus Semua</button>
                    <button onClick={() => setSelected([])} style={{ marginLeft: 'auto', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--muted)', fontSize: '.82rem', fontWeight: 600 }}>✕ Reset</button>
                </div>
            )}

            <div className="admin-table-wrap">
                <div style={{ overflowX: 'auto', WebkitOverflowScrolling: 'touch', paddingBottom: '10px' }}>
                    <table style={{ minWidth: '900px' }}>
                        <thead>
                            <tr>
                                <th><input type="checkbox" checked={selected.length === orders.length && orders.length > 0} onChange={toggleAll} /></th>
                                <th>Nama</th>
                                <th>Email</th>
                                <th>WhatsApp</th>
                                <th>Nominal</th>
                                <th>Bank</th>
                                <th>Status</th>
                                <th>Bukti</th>
                                <th>Tanggal</th>
                                <th>Aksi</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading && (
                                <tr><td colSpan={10} style={{ textAlign: 'center', padding: 32 }}>⏳ Memuat...</td></tr>
                            )}
                            {!loading && orders.length === 0 && (
                                <tr><td colSpan={10} style={{ textAlign: 'center', padding: 32, color: 'var(--muted)' }}>Tidak ada order</td></tr>
                            )}
                            {orders.map(o => (
                                <tr key={o._id}>
                                    <td><input type="checkbox" checked={selected.includes(o._id)} onChange={() => toggleSelect(o._id)} /></td>
                                    <td style={{ fontWeight: 700, whiteSpace: 'nowrap' }}>{o.name}</td>
                                    <td style={{ fontSize: '.82rem' }}>{o.email}</td>
                                    <td style={{ fontSize: '.82rem' }}>{o.phone}</td>
                                    <td style={{ fontWeight: 700, whiteSpace: 'nowrap' }}>Rp {o.totalAmount?.toLocaleString('id-ID')}</td>
                                    <td style={{ fontSize: '.82rem', whiteSpace: 'nowrap' }}>{o.bankName}</td>
                                    <td><span className={`badge badge-${o.status}`}>{o.status}</span></td>
                                    <td>
                                        {o.paymentProofUrl
                                            ? <button onClick={() => { setModal(o); setResendEmail(o.email); setEditPhone(false); }} style={{ background: 'none', border: 'none', color: 'var(--clay-orange)', fontWeight: 700, fontSize: '.78rem', cursor: 'pointer', padding: 0 }}>📎 Lihat</button>
                                            : <span style={{ color: 'var(--muted)', fontSize: '.78rem' }}>-</span>
                                        }
                                    </td>
                                    <td style={{ fontSize: '.78rem', whiteSpace: 'nowrap' }}>{fmtDate(o.createdAt)}</td>
                                    <td>
                                        <div style={{ display: 'flex', gap: 4 }}>
                                            <button className="action-btn action-info" onClick={() => { setModal(o); setResendEmail(o.email); setEditPhone(false); }} title="Detail">👁</button>
                                            <button
                                                className="action-btn"
                                                onClick={() => handleWA(o)}
                                                title={o.fuForStatus === o.status ? 'Sudah di-FU ✓' : 'Follow Up WA'}
                                                style={o.fuForStatus === o.status
                                                    ? { background: '#e0e0e0', color: '#888', border: '1px solid rgba(0,0,0,.12)' }
                                                    : { background: '#e8f5e9', color: '#2e7d32', border: '1px solid rgba(46,125,50,.2)' }
                                                }
                                            >
                                                {o.fuForStatus === o.status ? '✓' : '💬'}
                                            </button>
                                            {o.status === 'pending' && (
                                                <>
                                                    <button className="action-btn action-approve" onClick={() => handleApprove(o)} title="Approve order">✅</button>
                                                    <button className="action-btn action-reject" onClick={() => handleReject(o._id)}>❌</button>
                                                </>
                                            )}
                                            <button className="action-btn action-delete" onClick={() => handleDelete(o._id)}>🗑</button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                {(() => {
                    const totalPages = Math.ceil(total / 20);
                    if (totalPages <= 1) return null;

                    // Build page number list with ellipsis
                    const getPages = () => {
                        const pages = [];
                        if (totalPages <= 7) {
                            for (let i = 1; i <= totalPages; i++) pages.push(i);
                            return pages;
                        }
                        pages.push(1);
                        if (page > 3) pages.push('...');
                        for (let i = Math.max(2, page - 1); i <= Math.min(totalPages - 1, page + 1); i++) pages.push(i);
                        if (page < totalPages - 2) pages.push('...');
                        pages.push(totalPages);
                        return pages;
                    };

                    const btnStyle = (active) => ({
                        minWidth: 36, height: 36, borderRadius: 10, border: '2px solid',
                        cursor: 'pointer', fontWeight: 700, fontFamily: 'inherit', fontSize: '.85rem',
                        padding: '0 10px',
                        background: active ? 'var(--clay-orange)' : '#fff',
                        color: active ? '#fff' : 'var(--muted)',
                        borderColor: active ? 'var(--clay-orange)' : 'rgba(0,0,0,.08)',
                        boxShadow: active ? '0 3px 0 rgba(255,159,67,.3)' : '0 2px 0 rgba(0,0,0,.05)',
                        transition: 'all .15s',
                    });

                    return (
                        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 6, padding: '16px', flexWrap: 'nowrap' }}>
                            {/* Prev */}
                            <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
                                style={{ ...btnStyle(false), opacity: page === 1 ? 0.4 : 1, cursor: page === 1 ? 'not-allowed' : 'pointer' }}>
                                ‹
                            </button>

                            {/* Page numbers */}
                            {getPages().map((p, i) =>
                                p === '...'
                                    ? <span key={`dot-${i}`} style={{ color: 'var(--muted)', fontWeight: 700, padding: '0 2px', userSelect: 'none' }}>…</span>
                                    : <button key={p} onClick={() => setPage(p)} style={btnStyle(page === p)}>{p}</button>
                            )}

                            {/* Next */}
                            <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}
                                style={{ ...btnStyle(false), opacity: page === totalPages ? 0.4 : 1, cursor: page === totalPages ? 'not-allowed' : 'pointer' }}>
                                ›
                            </button>

                            {/* Page info */}
                            <span style={{ fontSize: '.8rem', color: 'var(--muted)', fontWeight: 600, marginLeft: 8, whiteSpace: 'nowrap' }}>
                                {page} / {totalPages}
                            </span>
                        </div>
                    );
                })()}

            </div>

            {/* Detail Modal */}
            {modal && (
                <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,.5)', zIndex: 999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }} onClick={() => setModal(null)}>
                    <div style={{ background: '#fff', borderRadius: 24, padding: 32, maxWidth: 520, width: '100%', boxShadow: '0 20px 60px rgba(0,0,0,.2)', maxHeight: '90vh', overflowY: 'auto' }} onClick={e => e.stopPropagation()}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                            <h3 style={{ fontFamily: 'Nunito', fontWeight: 900, fontSize: '1.2rem' }}>Detail Order</h3>
                            <button onClick={() => setModal(null)} style={{ background: 'none', border: 'none', fontSize: '1.4rem', cursor: 'pointer', color: 'var(--muted)' }}>✕</button>
                        </div>
                        <div style={{ display: 'grid', gap: 10 }}>
                            {[
                                ['ID', modal._id?.toString().slice(-8).toUpperCase()],
                                ['Nama', modal.name],
                                ['Email', modal.email],
                            ].map(([k, v]) => (
                                <div key={k} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid rgba(0,0,0,.05)', fontSize: '.88rem' }}>
                                    <span style={{ color: 'var(--muted)', fontWeight: 600 }}>{k}</span>
                                    <span style={{ fontWeight: 700 }}>{v}</span>
                                </div>
                            ))}

                            {/* WhatsApp — editable */}
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: '1px solid rgba(0,0,0,.05)', fontSize: '.88rem', gap: 8 }}>
                                <span style={{ color: 'var(--muted)', fontWeight: 600, flexShrink: 0 }}>WhatsApp</span>
                                {editPhone ? (
                                    <div style={{ display: 'flex', gap: 6, alignItems: 'center', flex: 1, justifyContent: 'flex-end' }}>
                                        <input
                                            type="tel"
                                            value={editPhoneVal}
                                            onChange={e => setEditPhoneVal(e.target.value)}
                                            onKeyDown={e => { if (e.key === 'Enter') savePhone(); if (e.key === 'Escape') setEditPhone(false); }}
                                            autoFocus
                                            style={{
                                                padding: '5px 10px', borderRadius: 8, border: '2px solid var(--clay-orange)',
                                                fontFamily: 'inherit', fontSize: '.85rem', fontWeight: 700,
                                                width: 160, outline: 'none',
                                            }}
                                        />
                                        <button onClick={savePhone} style={{ padding: '5px 10px', background: 'var(--clay-orange)', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 800, cursor: 'pointer', fontSize: '.8rem' }}>Simpan</button>
                                        <button onClick={() => setEditPhone(false)} style={{ padding: '5px 8px', background: '#f0f0f0', color: '#888', border: 'none', borderRadius: 8, fontWeight: 700, cursor: 'pointer', fontSize: '.8rem' }}>✕</button>
                                    </div>
                                ) : (
                                    <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                                        <span style={{ fontWeight: 700 }}>{modal.phone}</span>
                                        <button
                                            onClick={() => { setEditPhone(true); setEditPhoneVal(modal.phone || ''); }}
                                            title="Edit nomor WA"
                                            style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '.85rem', color: 'var(--clay-orange)', padding: '2px 4px', borderRadius: 6, lineHeight: 1 }}
                                        >✏️</button>
                                    </div>
                                )}
                            </div>

                            {[
                                ['Bank', modal.bankName],
                                ['Rekening', modal.bankNumber],
                                ['Atas Nama', modal.bankHolder],
                                ['Nominal', `Rp ${modal.totalAmount?.toLocaleString('id-ID')} (kode: +${modal.uniqueCode})`],
                                ['Status', modal.status],
                                ['Tanggal', fmtDate(modal.createdAt)],
                            ].map(([k, v]) => (
                                <div key={k} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid rgba(0,0,0,.05)', fontSize: '.88rem' }}>
                                    <span style={{ color: 'var(--muted)', fontWeight: 600 }}>{k}</span>
                                    <span style={{ fontWeight: 700 }}>{v}</span>
                                </div>
                            ))}
                        </div>
                        {/* Bukti Transfer + Upload by Admin */}
                        <div style={{ marginTop: 16 }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                                <p style={{ fontWeight: 700, fontSize: '.88rem', color: 'var(--text)', margin: 0 }}>📎 Bukti Transfer</p>
                                <label style={{
                                    display: 'inline-flex', alignItems: 'center', gap: 4,
                                    padding: '5px 12px', background: adminUploading ? '#ccc' : 'var(--clay-orange)',
                                    color: '#fff', borderRadius: 8, fontWeight: 700, fontSize: '.75rem',
                                    cursor: adminUploading ? 'not-allowed' : 'pointer',
                                    boxShadow: adminUploading ? 'none' : '0 3px 0 #b06000',
                                }}>
                                    {adminUploading ? '⏳ Uploading...' : (modal.paymentProofUrl ? '🔄 Ganti' : '⬆️ Upload Bukti')}
                                    <input
                                        type="file"
                                        accept="image/*"
                                        style={{ display: 'none' }}
                                        disabled={adminUploading}
                                        onChange={handleAdminUploadProof}
                                    />
                                </label>
                            </div>
                            {modal.paymentProofUrl ? (
                                <img
                                    src={modal.paymentProofUrl}
                                    alt="Bukti Transfer"
                                    style={{ width: '100%', borderRadius: 12, border: '1px solid rgba(0,0,0,.08)', objectFit: 'contain', maxHeight: 400, background: '#f8f8f8' }}
                                />
                            ) : (
                                <div style={{ padding: '24px', background: '#f9f9f9', borderRadius: 12, border: '2px dashed rgba(0,0,0,.1)', textAlign: 'center', color: 'var(--muted)', fontSize: '.85rem' }}>
                                    Belum ada bukti transfer
                                </div>
                            )}
                        </div>

                        {/* WhatsApp Follow Up Button */}
                        <div style={{ marginTop: 20 }}>
                            <button
                                onClick={() => handleWA(modal)}
                                style={{
                                    width: '100%', padding: '12px 0', background: '#25D366', color: '#fff',
                                    border: 'none', borderRadius: 12, fontWeight: 800, fontSize: '1rem',
                                    cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                                    boxShadow: '0 4px 12px rgba(37, 211, 102, 0.3)'
                                }}
                            >
                                💬 Follow Up via WhatsApp
                            </button>
                        </div>

                        {/* Resend email */}
                        <div style={{ marginTop: 20, padding: '16px', background: '#fff0e8', borderRadius: 14 }}>
                            <p style={{ fontWeight: 700, fontSize: '.88rem', marginBottom: 8 }}>📧 Kirim Ulang Email Akses</p>
                            <input
                                type="email"
                                className="form-input"
                                value={resendEmail}
                                onChange={e => setResendEmail(e.target.value)}
                                style={{ marginBottom: 8 }}
                                placeholder="Email penerima"
                            />
                            <button className="action-btn action-email" onClick={handleResendEmail} disabled={resendLoading} style={{ width: '100%', justifyContent: 'center', padding: '10px 0' }}>
                                {resendLoading ? '⏳ Mengirim...' : '📤 Kirim Email'}
                            </button>
                        </div>

                        {/* Quick actions */}
                        {modal.status === 'pending' && (
                            <div style={{ display: 'flex', gap: 8, marginTop: 16 }}>
                                <button className="action-btn action-approve" style={{ flex: 1, justifyContent: 'center', padding: '12px 0' }} onClick={() => { setModal(null); handleApprove(modal); }}>✅ Approve</button>
                                <button className="action-btn action-reject" style={{ flex: 1, justifyContent: 'center', padding: '12px 0' }} onClick={() => { handleReject(modal._id); setModal(null); }}>❌ Reject</button>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* Toast */}
            {toast && (
                <div style={{ position: 'fixed', bottom: 24, right: 24, background: '#1a1a2e', color: '#fff', padding: '14px 22px', borderRadius: 14, fontWeight: 700, fontSize: '.9rem', boxShadow: '0 8px 32px rgba(0,0,0,.3)', zIndex: 9999, animation: 'popupIn .3s ease' }}>
                    {toast}
                </div>
            )}

            {/* Confirm Approve Modal */}
            {confirmApprove && (
                <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,.5)', zIndex: 10000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
                    <div style={{ background: '#fff', borderRadius: 20, padding: 28, maxWidth: 420, width: '100%', boxShadow: '0 20px 60px rgba(0,0,0,.3)', animation: 'popupIn .25s ease' }}>
                        <div style={{ fontSize: '2rem', textAlign: 'center', marginBottom: 8 }}>✅</div>
                        <h3 style={{ fontFamily: 'Nunito', fontWeight: 900, fontSize: '1.15rem', textAlign: 'center', marginBottom: 4 }}>Konfirmasi Approve Order</h3>
                        <p style={{ textAlign: 'center', color: 'var(--muted)', fontSize: '.85rem', marginBottom: 20 }}>Pastikan bukti transfer sudah sesuai sebelum approve.</p>

                        <div style={{ background: '#f0fdf4', border: '2px solid rgba(107,203,119,.3)', borderRadius: 14, padding: '14px 16px', marginBottom: 20, fontSize: '.875rem', lineHeight: 2 }}>
                            <div><strong>👤 Nama:</strong> {confirmApprove.name}</div>
                            <div><strong>📧 Email:</strong> {confirmApprove.email}</div>
                            <div><strong>💰 Nominal:</strong> Rp {confirmApprove.totalAmount?.toLocaleString('id-ID')}</div>
                            <div><strong>🏦 Bank:</strong> {confirmApprove.bankName}</div>
                        </div>

                        <p style={{ fontSize: '.8rem', color: '#e67e22', fontWeight: 700, textAlign: 'center', marginBottom: 16 }}>
                            ⚠️ Setelah approve, email akses otomatis terkirim ke buyer.
                        </p>

                        <div style={{ display: 'flex', gap: 10 }}>
                            <button
                                onClick={() => setConfirmApprove(null)}
                                disabled={approveLoading}
                                style={{ flex: 1, padding: '12px 0', borderRadius: 12, border: '2px solid rgba(0,0,0,.1)', background: '#f5f5f5', fontFamily: 'inherit', fontWeight: 700, cursor: 'pointer', fontSize: '.88rem' }}
                            >
                                Batal
                            </button>
                            <button
                                onClick={doApprove}
                                disabled={approveLoading}
                                style={{ flex: 2, padding: '12px 0', borderRadius: 12, border: 'none', background: 'linear-gradient(135deg, #6bcb77, #38d9a9)', color: '#fff', fontFamily: 'inherit', fontWeight: 800, cursor: approveLoading ? 'not-allowed' : 'pointer', fontSize: '.9rem', boxShadow: '0 4px 12px rgba(107,203,119,.35)' }}
                            >
                                {approveLoading ? '⏳ Memproses...' : '✅ Ya, Approve Sekarang'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

        </>
    );
}
