'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';

export default function AdminDashboard() {
    const [stats, setStats] = useState({ total: 0, pending: 0, approved: 0, rejected: 0, revenue: 0 });
    const [recent, setRecent] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const res = await fetch('/api/orders?limit=5');
                if (res.status === 401) { window.location.href = '/admin/login'; return; }
                const data = await res.json();
                const orders = data.orders || [];
                const approved = orders.filter(o => o.status === 'approved');
                const pending = orders.filter(o => o.status === 'pending');
                const rejected = orders.filter(o => o.status === 'rejected');

                // Fetch all for stats
                const allRes = await fetch('/api/orders?limit=1000');
                const allData = await allRes.json();
                const all = allData.orders || [];
                const totalRev = all.filter(o => o.status === 'approved').reduce((s, o) => s + (o.totalAmount || 0), 0);

                setStats({
                    total: allData.total || 0,
                    pending: all.filter(o => o.status === 'pending').length,
                    approved: all.filter(o => o.status === 'approved').length,
                    rejected: all.filter(o => o.status === 'rejected').length,
                    revenue: totalRev,
                });
                setRecent(orders.slice(0, 5));
            } catch (err) {
                console.error(err);
            }
            setLoading(false);
        };
        fetchData();
    }, []);

    const fmtRp = n => 'Rp ' + (n || 0).toLocaleString('id-ID');

    return (
        <>
            <div className="admin-header">
                <div>
                    <div className="admin-title">Dashboard</div>
                    <div className="admin-subtitle">Selamat datang kembali! Berikut ringkasan hari ini.</div>
                </div>
                <Link href="/admin/orders" className="action-btn action-info" style={{ padding: '10px 18px', fontSize: '.85rem' }}>
                    Lihat Semua Order →
                </Link>
            </div>

            {loading ? (
                <div style={{ textAlign: 'center', padding: 60 }}><div style={{ fontSize: '2.5rem' }}>⏳</div></div>
            ) : (
                <>
                    <div className="admin-stats">
                        {[
                            { label: 'Total Order', val: stats.total, icon: '📦', color: '#4d96ff' },
                            { label: '⏳ Pending', val: stats.pending, icon: '🕐', color: '#ff9f43' },
                            { label: '✅ Approved', val: stats.approved, icon: '✅', color: '#6bcb77' },
                            { label: '❌ Rejected', val: stats.rejected, icon: '❌', color: '#ff6b6b' },
                            { label: '💰 Total Revenue', val: fmtRp(stats.revenue), icon: '💰', color: '#c77dff', wide: true },
                        ].map(s => (
                            <div key={s.label} className="admin-stat" style={{ gridColumn: s.wide ? 'span 2' : 'span 1' }}>
                                <div style={{ fontSize: '1.5rem', marginBottom: 6 }}>{s.icon}</div>
                                <div className="admin-stat-val" style={{ color: s.color, fontSize: s.wide ? '1.6rem' : '2rem' }}>{s.val}</div>
                                <div className="admin-stat-label">{s.label}</div>
                            </div>
                        ))}
                    </div>

                    {/* Recent Orders */}
                    <div className="admin-table-wrap">
                        <div className="admin-table-header">
                            <h3 style={{ fontFamily: 'Nunito', fontWeight: 800, fontSize: '1rem' }}>Order Terbaru</h3>
                            <Link href="/admin/orders" style={{ fontSize: '.82rem', color: 'var(--clay-orange)', fontWeight: 700, textDecoration: 'none' }}>Lihat semua →</Link>
                        </div>
                        <div style={{ overflowX: 'auto' }}>
                            <table>
                                <thead>
                                    <tr>
                                        <th>Nama</th>
                                        <th>Email</th>
                                        <th>Total</th>
                                        <th>Bank</th>
                                        <th>Status</th>
                                        <th>Tanggal</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {recent.length === 0 && (
                                        <tr><td colSpan={6} style={{ textAlign: 'center', padding: 28, color: 'var(--muted)' }}>Belum ada order</td></tr>
                                    )}
                                    {recent.map(o => (
                                        <tr key={o._id}>
                                            <td style={{ fontWeight: 700 }}>{o.name}</td>
                                            <td>{o.email}</td>
                                            <td style={{ fontWeight: 700 }}>Rp {o.totalAmount?.toLocaleString('id-ID')}</td>
                                            <td>{o.bankName}</td>
                                            <td><span className={`badge badge-${o.status}`}>{o.status}</span></td>
                                            <td>{new Date(o.createdAt).toLocaleDateString('id-ID')}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </>
            )}
        </>
    );
}
