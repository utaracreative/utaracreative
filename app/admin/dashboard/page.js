'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';

export default function AdminDashboard() {
    const [stats, setStats] = useState({ total: 0, pending: 0, approved: 0, rejected: 0, revenue: 0 });
    const [recent, setRecent] = useState([]);
    const [chartData, setChartData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [greeting, setGreeting] = useState('');
    const [animated, setAnimated] = useState(false);

    useEffect(() => {
        const h = new Date().getHours();
        setGreeting(h < 11 ? 'Selamat Pagi' : h < 15 ? 'Selamat Siang' : h < 19 ? 'Selamat Sore' : 'Selamat Malam');
    }, []);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const res = await fetch('/api/orders?limit=5');
                if (res.status === 401) { window.location.href = '/admin/login'; return; }
                const data = await res.json();
                const orders = data.orders || [];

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

                const dailyStats = {};
                const today = new Date();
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
            setTimeout(() => setAnimated(true), 100);
        };
        fetchData();
    }, []);

    const fmtRp = n => 'Rp ' + (n || 0).toLocaleString('id-ID');
    const maxRevenue = Math.max(...chartData.map(d => d.revenue), 1);

    const statCards = [
        {
            label: 'Total Order',
            val: stats.total,
            icon: '📦',
            gradient: 'linear-gradient(135deg, #4d96ff 0%, #845ef7 100%)',
            shadow: 'rgba(77, 150, 255, 0.35)',
            bg: '#eef3ff',
        },
        {
            label: 'Menunggu',
            val: stats.pending,
            icon: '⏳',
            gradient: 'linear-gradient(135deg, #ff9f43 0%, #ff6b6b 100%)',
            shadow: 'rgba(255, 159, 67, 0.35)',
            bg: '#fff8ed',
        },
        {
            label: 'Disetujui',
            val: stats.approved,
            icon: '✅',
            gradient: 'linear-gradient(135deg, #6bcb77 0%, #38d9a9 100%)',
            shadow: 'rgba(107, 203, 119, 0.35)',
            bg: '#edfff4',
        },
        {
            label: 'Ditolak',
            val: stats.rejected,
            icon: '❌',
            gradient: 'linear-gradient(135deg, #ff6b6b 0%, #ff6b9d 100%)',
            shadow: 'rgba(255, 107, 107, 0.35)',
            bg: '#ffeaea',
        },
    ];

    if (loading) return (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '60vh', flexDirection: 'column', gap: 16 }}>
            <div className="dash-spinner" />
            <p style={{ color: 'var(--muted)', fontWeight: 600, fontSize: '.9rem' }}>Memuat data...</p>
        </div>
    );

    return (
        <div className="dash-wrap">
            {/* Header */}
            <div className="dash-header">
                <div>
                    <div className="dash-greeting">{greeting}, Admin 👋</div>
                    <div className="dash-title">Dashboard</div>
                    <div className="dash-subtitle">Berikut ringkasan performa toko Anda hari ini</div>
                </div>
                <Link href="/admin/orders" className="dash-cta">
                    Semua Order →
                </Link>
            </div>

            {/* Stat Cards */}
            <div className="dash-stats-grid">
                {statCards.map((s, i) => (
                    <div
                        key={s.label}
                        className="dash-stat-card"
                        style={{
                            '--card-shadow': s.shadow,
                            '--card-bg': s.bg,
                            opacity: animated ? 1 : 0,
                            transform: animated ? 'translateY(0)' : 'translateY(20px)',
                            transition: `opacity .4s ease ${i * 0.08}s, transform .4s ease ${i * 0.08}s`,
                        }}
                    >
                        <div className="dash-stat-icon" style={{ background: s.gradient }}>
                            <span>{s.icon}</span>
                        </div>
                        <div className="dash-stat-info">
                            <div className="dash-stat-val">{s.val}</div>
                            <div className="dash-stat-label">{s.label}</div>
                        </div>
                        <div className="dash-stat-bg" style={{ background: s.bg }} />
                    </div>
                ))}
            </div>

            {/* Revenue Banner */}
            <div
                className="dash-revenue"
                style={{
                    opacity: animated ? 1 : 0,
                    transform: animated ? 'translateY(0)' : 'translateY(20px)',
                    transition: 'opacity .4s ease .35s, transform .4s ease .35s',
                }}
            >
                <div className="dash-revenue-left">
                    <div className="dash-revenue-label">💰 Total Pendapatan Bersih</div>
                    <div className="dash-revenue-val">{fmtRp(stats.revenue)}</div>
                    <div className="dash-revenue-sub">Dari {stats.approved} order yang disetujui</div>
                </div>
                <div className="dash-revenue-orb" aria-hidden>
                    <span>💰</span>
                </div>
                <div className="dash-revenue-sparkle" aria-hidden>✨</div>
            </div>

            {/* Chart + Quick Stats row */}
            <div className="dash-row">
                {/* Bar Chart */}
                <div
                    className="dash-card dash-chart-card"
                    style={{
                        opacity: animated ? 1 : 0,
                        transform: animated ? 'translateY(0)' : 'translateY(20px)',
                        transition: 'opacity .4s ease .45s, transform .4s ease .45s',
                    }}
                >
                    <div className="dash-card-header">
                        <div>
                            <div className="dash-card-title">📈 Penjualan 7 Hari</div>
                            <div className="dash-card-sub">Revenue harian dari order disetujui</div>
                        </div>
                    </div>

                    <div className="dash-chart">
                        {chartData.map((d, i) => {
                            const hp = (d.revenue / maxRevenue) * 100;
                            return (
                                <div key={i} className="dash-bar-col">
                                    <div className="dash-bar-tooltip">
                                        <strong>{fmtRp(d.revenue)}</strong>
                                        <span>{d.count} order</span>
                                    </div>
                                    <div
                                        className="dash-bar"
                                        style={{
                                            height: animated ? `${Math.max(hp, d.revenue > 0 ? 6 : 2)}%` : '2%',
                                            opacity: d.revenue > 0 ? 1 : 0.25,
                                            transition: `height .6s cubic-bezier(.34,1.56,.64,1) ${i * 0.07}s`,
                                        }}
                                    />
                                    <div className="dash-bar-label">{d.date}</div>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Quick Stats */}
                <div
                    className="dash-quick-stats"
                    style={{
                        opacity: animated ? 1 : 0,
                        transform: animated ? 'translateY(0)' : 'translateY(20px)',
                        transition: 'opacity .4s ease .5s, transform .4s ease .5s',
                    }}
                >
                    <div className="dash-card" style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                        <div className="dash-card-header">
                            <div className="dash-card-title">🔢 Ringkasan</div>
                        </div>

                        <div className="dash-quick-list">
                            {[
                                { label: 'Tingkat Konversi', val: stats.total > 0 ? `${Math.round((stats.approved / stats.total) * 100)}%` : '0%', icon: '📊', color: '#4d96ff' },
                                { label: 'Rata-rata Order', val: stats.approved > 0 ? fmtRp(Math.round(stats.revenue / stats.approved)) : 'Rp 0', icon: '💵', color: '#6bcb77' },
                                { label: 'Pending Aktif', val: stats.pending, icon: '⏳', color: '#ff9f43' },
                                { label: 'Order Ditolak', val: stats.rejected, icon: '❌', color: '#ff6b6b' },
                            ].map(item => (
                                <div key={item.label} className="dash-quick-item">
                                    <div className="dash-quick-icon" style={{ background: item.color + '15', color: item.color }}>
                                        {item.icon}
                                    </div>
                                    <div className="dash-quick-info">
                                        <div className="dash-quick-label">{item.label}</div>
                                        <div className="dash-quick-val" style={{ color: item.color }}>{item.val}</div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <Link href="/admin/orders" className="dash-view-all">
                            Kelola Semua Order →
                        </Link>
                    </div>
                </div>
            </div>

            {/* Recent Orders */}
            <div
                className="dash-card"
                style={{
                    opacity: animated ? 1 : 0,
                    transform: animated ? 'translateY(0)' : 'translateY(20px)',
                    transition: 'opacity .4s ease .55s, transform .4s ease .55s',
                }}
            >
                <div className="dash-card-header">
                    <div>
                        <div className="dash-card-title">🛒 Order Terbaru</div>
                        <div className="dash-card-sub">5 order paling baru masuk</div>
                    </div>
                    <Link href="/admin/orders" style={{ fontSize: '.82rem', color: 'var(--clay-orange)', fontWeight: 700, textDecoration: 'none' }}>
                        Lihat semua →
                    </Link>
                </div>

                {recent.length === 0 ? (
                    <div className="dash-empty">
                        <div style={{ fontSize: '2.5rem', marginBottom: 12 }}>📭</div>
                        <p>Belum ada order masuk</p>
                    </div>
                ) : (
                    <div style={{ overflowX: 'auto' }}>
                        <table className="dash-table">
                            <thead>
                                <tr>
                                    <th>Nama</th>
                                    <th>Email</th>
                                    <th>Nominal</th>
                                    <th>Bank</th>
                                    <th>Status</th>
                                    <th>Tanggal</th>
                                </tr>
                            </thead>
                            <tbody>
                                {recent.map(o => (
                                    <tr key={o._id}>
                                        <td><span className="dash-name">{o.name}</span></td>
                                        <td style={{ fontSize: '.82rem', color: 'var(--muted)' }}>{o.email}</td>
                                        <td><span className="dash-amount">Rp {o.totalAmount?.toLocaleString('id-ID')}</span></td>
                                        <td style={{ fontSize: '.82rem' }}>{o.bankName}</td>
                                        <td><span className={`badge badge-${o.status}`}>{o.status}</span></td>
                                        <td style={{ fontSize: '.78rem', color: 'var(--muted)' }}>{new Date(o.createdAt).toLocaleDateString('id-ID')}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}
