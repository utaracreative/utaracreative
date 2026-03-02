'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';

export default function AdminDashboard() {
    const [stats, setStats] = useState({ total: 0, pending: 0, approved: 0, rejected: 0, revenue: 0 });
    const [recent, setRecent] = useState([]);
    const [chartData, setChartData] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const res = await fetch('/api/orders?limit=5');
                if (res.status === 401) { window.location.href = '/admin/login'; return; }
                const data = await res.json();
                const orders = data.orders || [];

                // Fetch all for stats
                const allRes = await fetch('/api/orders?limit=1000');
                const allData = await allRes.json();
                const all = allData.orders || [];
                const approvedOrders = all.filter(o => o.status === 'approved');
                const totalRev = approvedOrders.reduce((s, o) => s + (o.totalAmount || 0), 0);

                setStats({
                    total: allData.total || 0,
                    pending: all.filter(o => o.status === 'pending').length,
                    approved: approvedOrders.length,
                    rejected: all.filter(o => o.status === 'rejected').length,
                    revenue: totalRev,
                });
                setRecent(orders.slice(0, 5));

                // Calculate daily sales for the last 7 days
                const dailyStats = {};
                const today = new Date();
                // Initialize last 7 days with 0
                for (let i = 6; i >= 0; i--) {
                    const d = new Date(today);
                    d.setDate(today.getDate() - i);
                    const dateStr = d.toLocaleDateString('id-ID', { day: '2-digit', month: 'short' });
                    dailyStats[dateStr] = { count: 0, revenue: 0, date: dateStr };
                }

                approvedOrders.forEach(order => {
                    const d = new Date(order.createdAt);
                    const dateStr = d.toLocaleDateString('id-ID', { day: '2-digit', month: 'short' });
                    if (dailyStats[dateStr]) {
                        dailyStats[dateStr].count += 1;
                        dailyStats[dateStr].revenue += (order.totalAmount || 0);
                    }
                });

                setChartData(Object.values(dailyStats));

            } catch (err) {
                console.error(err);
            }
            setLoading(false);
        };
        fetchData();
    }, []);

    const fmtRp = n => 'Rp ' + (n || 0).toLocaleString('id-ID');
    const maxRevenue = Math.max(...chartData.map(d => d.revenue), 1); // Avoid division by zero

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
                        ].map(s => (
                            <div key={s.label} className="admin-stat" style={{ gridColumn: 'span 1' }}>
                                <div style={{ fontSize: '1.5rem', marginBottom: 6 }}>{s.icon}</div>
                                <div className="admin-stat-val" style={{ color: s.color, fontSize: '2rem' }}>{s.val}</div>
                                <div className="admin-stat-label">{s.label}</div>
                            </div>
                        ))}
                        <div className="admin-stat" style={{ gridColumn: 'span 4', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '24px 32px' }}>
                            <div>
                                <div className="admin-stat-label" style={{ marginBottom: 4 }}>Total Pendapatan Bersih</div>
                                <div className="admin-stat-val" style={{ color: '#c77dff', fontSize: '2.4rem' }}>{fmtRp(stats.revenue)}</div>
                            </div>
                            <div style={{ fontSize: '3rem', opacity: 0.8 }}>💰</div>
                        </div>
                    </div>

                    {/* Daily Sales Chart */}
                    <div className="admin-table-wrap" style={{ marginTop: 24, padding: 24 }}>
                        <div className="admin-table-header" style={{ marginBottom: 20 }}>
                            <h3 style={{ fontFamily: 'Nunito', fontWeight: 800, fontSize: '1rem' }}>Statistik Penjualan (7 Hari Terakhir)</h3>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'flex-end', gap: '2%', height: 200, paddingBottom: 24, position: 'relative', borderBottom: '2px solid rgba(0,0,0,0.05)' }}>
                            {chartData.map((d, i) => {
                                const heightPercent = (d.revenue / maxRevenue) * 100;
                                return (
                                    <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end', height: '100%', position: 'relative' }}>
                                        {/* Tooltip on hover */}
                                        <div className="chart-tooltip" style={{ opacity: d.revenue > 0 ? 1 : 0, position: 'absolute', top: -30, background: '#1a1a2e', color: '#fff', padding: '4px 8px', borderRadius: 6, fontSize: '0.7rem', fontWeight: 700, pointerEvents: 'none', whiteSpace: 'nowrap', zIndex: 10, transform: `translateY(${-heightPercent}%)`, transition: 'all 0.3s ease' }}>
                                            {fmtRp(d.revenue)} ({d.count})
                                        </div>
                                        {/* Bar */}
                                        <div style={{ width: '100%', maxWidth: 40, background: 'linear-gradient(to top, var(--clay-orange), var(--clay-red))', height: `${heightPercent}%`, borderRadius: '6px 6px 0 0', transition: 'height 0.5s ease', boxShadow: 'inset 0 4px 0 rgba(255,255,255,0.2)' }} />
                                        {/* Date Label */}
                                        <div style={{ position: 'absolute', bottom: -24, fontSize: '0.75rem', fontWeight: 700, color: 'var(--muted)', whiteSpace: 'nowrap' }}>
                                            {d.date}
                                        </div>
                                    </div>
                                )
                            })}
                        </div>
                    </div>

                    {/* Recent Orders */}
                    <div className="admin-table-wrap" style={{ marginTop: 24 }}>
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
