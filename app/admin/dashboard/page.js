'use client';
import { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

const MONTHS = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];

export default function AdminDashboard() {
    const router = useRouter();
    const [stats, setStats] = useState({ total: 0, pending: 0, approved: 0, rejected: 0, revenue: 0 });
    const [recent, setRecent] = useState([]);
    const [chartData, setChartData] = useState([]);
    const [period, setPeriod] = useState({ revenue: 0, orders: 0 });
    const [loading, setLoading] = useState(true);
    const [greeting, setGreeting] = useState('');
    const [animated, setAnimated] = useState(false);
    const [sourceStats, setSourceStats] = useState([]);

    // Period selector state
    const now = new Date();
    const [mode, setMode] = useState('7d'); // '7d' | 'month' | 'range'
    const [selYear, setSelYear] = useState(now.getFullYear());
    const [selMonth, setSelMonth] = useState(now.getMonth() + 1);
    const [fromDate, setFromDate] = useState('');
    const [toDate, setToDate] = useState('');

    useEffect(() => {
        const h = new Date().getHours();
        setGreeting(h < 11 ? 'Selamat Pagi' : h < 15 ? 'Selamat Siang' : h < 19 ? 'Selamat Sore' : 'Selamat Malam');
    }, []);

    const fetchData = useCallback(async () => {
        setLoading(true);
        setAnimated(false);
        try {
            let url = `/api/dashboard?mode=${mode}`;
            if (mode === 'month') url += `&year=${selYear}&month=${selMonth}`;
            if (mode === 'range' && fromDate && toDate) url += `&from=${fromDate}&to=${toDate}`;

            const res = await fetch(url);
            if (res.status === 401) { window.location.href = '/admin/login'; return; }
            const data = await res.json();

            setStats(data.stats || {});
            setChartData(data.chart || []);
            setPeriod(data.period || { revenue: 0, orders: 0 });
            setRecent(data.recent || []);
            setSourceStats(data.sourceStats || []);
        } catch (err) {
            console.error(err);
        }
        setLoading(false);
        setTimeout(() => setAnimated(true), 80);
    }, [mode, selYear, selMonth, fromDate, toDate]);

    useEffect(() => {
        if (mode === 'range' && (!fromDate || !toDate)) return;
        fetchData();
    }, [fetchData]);

    const fmtRp = n => 'Rp ' + (n || 0).toLocaleString('id-ID');
    const maxRevenue = Math.max(...chartData.map(d => d.revenue), 1);

    const periodLabel = mode === 'today' ? 'Hari Ini'
        : mode === '7d' ? '7 Hari Terakhir'
            : mode === '30d' ? '30 Hari Terakhir'
                : mode === 'month' ? `${MONTHS[selMonth - 1]} ${selYear}`
                    : (fromDate && toDate) ? `${fromDate} s/d ${toDate}` : 'Range';

    const statCards = [
        { label: 'Total Order', val: stats.total, icon: '📦', gradient: 'linear-gradient(135deg, #4d96ff 0%, #845ef7 100%)', shadow: 'rgba(77,150,255,.35)', bg: '#eef3ff', link: '/admin/orders?status=all' },
        { label: 'Menunggu', val: stats.pending, icon: '⏳', gradient: 'linear-gradient(135deg, #ff9f43 0%, #ff6b6b 100%)', shadow: 'rgba(255,159,67,.35)', bg: '#fff8ed', link: '/admin/orders?status=pending' },
        { label: 'Disetujui', val: stats.approved, icon: '✅', gradient: 'linear-gradient(135deg, #6bcb77 0%, #38d9a9 100%)', shadow: 'rgba(107,203,119,.35)', bg: '#edfff4', link: '/admin/orders?status=approved' },
        { label: 'Ditolak', val: stats.rejected, icon: '❌', gradient: 'linear-gradient(135deg, #ff6b6b 0%, #ff6b9d 100%)', shadow: 'rgba(255,107,107,.35)', bg: '#ffeaea', link: '/admin/orders?status=rejected' },
    ];

    return (
        <div className="dash-wrap">
            {/* Header */}
            <div className="dash-header">
                <div>
                    <div className="dash-greeting">{greeting}, Admin 👋</div>
                    <div className="dash-title">Dashboard</div>
                    <div className="dash-subtitle">Ringkasan performa toko anda</div>
                </div>
                <Link href="/admin/orders" className="dash-cta">Semua Order →</Link>
            </div>

            {/* Stat Cards */}
            <div className="dash-stats-grid">
                {statCards.map((s, i) => (
                    <Link
                        key={s.label}
                        href={s.link}
                        className="dash-stat-card"
                        style={{
                            '--card-shadow': s.shadow,
                            '--card-bg': s.bg,
                            opacity: animated ? 1 : 0,
                            transform: animated ? 'translateY(0)' : 'translateY(20px)',
                            transition: `opacity .4s ease ${i * 0.08}s, transform .4s ease ${i * 0.08}s`,
                            textDecoration: 'none',
                            cursor: 'pointer',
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
                    </Link>
                ))}
            </div>

            {/* Revenue Banner */}
            <div className="dash-revenue" style={{ opacity: animated ? 1 : 0, transform: animated ? 'translateY(0)' : 'translateY(20px)', transition: 'opacity .4s ease .35s, transform .4s ease .35s' }}>
                <div className="dash-revenue-left">
                    <div className="dash-revenue-label">💰 Total Pendapatan Bersih (Semua Waktu)</div>
                    <div className="dash-revenue-val">{fmtRp(stats.revenue)}</div>
                    <div className="dash-revenue-sub">Dari {stats.approved} order yang disetujui</div>
                </div>
                <div className="dash-revenue-orb" aria-hidden><span>💰</span></div>
                <div className="dash-revenue-sparkle" aria-hidden>✨</div>
            </div>

            {/* Chart + Quick Stats row */}
            <div className="dash-row">
                {/* Bar Chart */}
                <div className="dash-card dash-chart-card" style={{ opacity: animated ? 1 : 0, transform: animated ? 'translateY(0)' : 'translateY(20px)', transition: 'opacity .4s ease .45s, transform .4s ease .45s' }}>
                    <div className="dash-card-header" style={{ flexWrap: 'wrap', gap: 12 }}>
                        <div>
                            <div className="dash-card-title">📈 Grafik Penjualan</div>
                            <div className="dash-card-sub">{periodLabel} · {fmtRp(period.revenue)} dari {period.orders} order</div>
                        </div>
                        {/* Period Controls */}
                        <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                            {['today', '7d', '30d', 'month', 'range'].map(m => (
                                <button
                                    key={m}
                                    onClick={() => setMode(m)}
                                    style={{
                                        padding: '6px 14px', borderRadius: 100, border: '2px solid', cursor: 'pointer',
                                        fontFamily: 'inherit', fontWeight: 700, fontSize: '.78rem',
                                        background: mode === m ? 'var(--clay-orange)' : '#fff',
                                        color: mode === m ? '#fff' : 'var(--muted)',
                                        borderColor: mode === m ? 'var(--clay-orange)' : 'rgba(0,0,0,.1)',
                                        transition: 'all .2s',
                                    }}
                                >
                                    {m === 'today' ? 'Hari Ini' : m === '7d' ? '7 Hari' : m === '30d' ? '30 Hari' : m === 'month' ? 'Bulanan' : 'Range'}
                                </button>
                            ))}

                            {mode === 'month' && (
                                <>
                                    <select value={selMonth} onChange={e => setSelMonth(Number(e.target.value))}
                                        style={{ padding: '6px 10px', borderRadius: 10, border: '2px solid rgba(0,0,0,.1)', fontFamily: 'inherit', fontWeight: 700, fontSize: '.8rem', background: '#fff', cursor: 'pointer' }}>
                                        {MONTHS.map((m, i) => <option key={i} value={i + 1}>{m}</option>)}
                                    </select>
                                    <select value={selYear} onChange={e => setSelYear(Number(e.target.value))}
                                        style={{ padding: '6px 10px', borderRadius: 10, border: '2px solid rgba(0,0,0,.1)', fontFamily: 'inherit', fontWeight: 700, fontSize: '.8rem', background: '#fff', cursor: 'pointer' }}>
                                        {[now.getFullYear() - 1, now.getFullYear(), now.getFullYear() + 1].map(y => <option key={y} value={y}>{y}</option>)}
                                    </select>
                                </>
                            )}

                            {mode === 'range' && (
                                <>
                                    <input type="date" value={fromDate} onChange={e => setFromDate(e.target.value)}
                                        style={{ padding: '6px 10px', borderRadius: 10, border: '2px solid rgba(0,0,0,.1)', fontFamily: 'inherit', fontSize: '.8rem', background: '#fff', cursor: 'pointer' }} />
                                    <span style={{ color: 'var(--muted)', fontWeight: 700, fontSize: '.8rem' }}>s/d</span>
                                    <input type="date" value={toDate} onChange={e => setToDate(e.target.value)}
                                        style={{ padding: '6px 10px', borderRadius: 10, border: '2px solid rgba(0,0,0,.1)', fontFamily: 'inherit', fontSize: '.8rem', background: '#fff', cursor: 'pointer' }} />
                                </>
                            )}
                        </div>
                    </div>

                    {loading ? (
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 180 }}>
                            <div className="dash-spinner" />
                        </div>
                    ) : (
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
                                                transition: `height .6s cubic-bezier(.34,1.56,.64,1) ${i * 0.04}s`,
                                            }}
                                        />
                                        <div className="dash-bar-label" style={{ fontSize: chartData.length > 14 ? '.6rem' : '.68rem' }}>{d.date}</div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>

                {/* Quick Stats */}
                <div className="dash-quick-stats" style={{ opacity: animated ? 1 : 0, transform: animated ? 'translateY(0)' : 'translateY(20px)', transition: 'opacity .4s ease .5s, transform .4s ease .5s' }}>
                    <div className="dash-card" style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                        <div className="dash-card-header">
                            <div className="dash-card-title">🔢 Ringkasan</div>
                        </div>
                        <div className="dash-quick-list">
                            {[
                                { label: 'Total Order (Hari Ini)', val: stats.todayTotal, icon: '🔥', color: '#ff4757' },
                                { label: 'Disetujui (Hari Ini)', val: stats.todayApproved, icon: '✨', color: '#2ed573' },
                                { label: 'Konversi (all-time)', val: stats.total > 0 ? `${Math.round((stats.approved / stats.total) * 100)}%` : '0%', icon: '📊', color: '#4d96ff' },
                                { label: 'Rata-rata/Order', val: stats.approved > 0 ? fmtRp(Math.round(stats.revenue / stats.approved)) : 'Rp 0', icon: '💵', color: '#6bcb77' },
                                { label: `Revenue ${periodLabel}`, val: fmtRp(period.revenue), icon: '📅', color: '#c77dff' },
                                { label: `Order ${periodLabel}`, val: period.orders, icon: '🛒', color: '#ff9f43' },
                                { label: 'Pending Aktif', val: stats.pending, icon: '⏳', color: '#ff6b6b' },
                            ].map(item => (
                                <div key={item.label} className="dash-quick-item">
                                    <div className="dash-quick-icon" style={{ background: item.color + '15', color: item.color }}>{item.icon}</div>
                                    <div className="dash-quick-info">
                                        <div className="dash-quick-label">{item.label}</div>
                                        <div className="dash-quick-val" style={{ color: item.color }}>{item.val}</div>
                                    </div>
                                </div>
                            ))}
                        </div>
                        <Link href="/admin/orders" className="dash-view-all">Kelola Semua Order →</Link>
                    </div>
                </div>
            </div>

            {/* Lead Source Breakdown */}
            <div className="dash-card" style={{ opacity: animated ? 1 : 0, transform: animated ? 'translateY(0)' : 'translateY(20px)', transition: 'opacity .4s ease .58s, transform .4s ease .58s' }}>
                <div className="dash-card-header">
                    <div>
                        <div className="dash-card-title">📡 Sumber Lead</div>
                        <div className="dash-card-sub">Dari mana pembeli kamu datang (all-time)</div>
                    </div>
                </div>
                {sourceStats.length === 0 ? (
                    <div className="dash-empty">
                        <div style={{ fontSize: '2.5rem', marginBottom: 12 }}>📭</div>
                        <p>Belum ada data sumber. Tambahkan <code style={{ background: '#f4f4f4', borderRadius: 6, padding: '2px 8px', fontSize: '.82rem' }}>?utm_source=facebook</code> ke link kamu.</p>
                    </div>
                ) : (() => {
                    const SOURCE_META = {
                        facebook: { icon: '📘', label: 'Facebook', color: '#1877f2' },
                        instagram: { icon: '📸', label: 'Instagram', color: '#e1306c' },
                        tiktok: { icon: '🎵', label: 'TikTok', color: '#010101' },
                        google: { icon: '🔍', label: 'Google', color: '#4285f4' },
                        whatsapp: { icon: '💬', label: 'WhatsApp', color: '#25d366' },
                        youtube: { icon: '▶️', label: 'YouTube', color: '#ff0000' },
                        twitter: { icon: '🐦', label: 'Twitter', color: '#1da1f2' },
                        organic: { icon: '🌱', label: 'Organik', color: '#6bcb77' },
                    };
                    const total = sourceStats.reduce((s, x) => s + x.count, 0);
                    const maxCount = Math.max(...sourceStats.map(x => x.count), 1);
                    return (
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 14, padding: '4px 0 8px' }}>
                            {sourceStats.map((s, i) => {
                                const meta = SOURCE_META[s.source] || { icon: '🔗', label: s.source.charAt(0).toUpperCase() + s.source.slice(1), color: '#845ef7' };
                                const pct = total > 0 ? Math.round((s.count / total) * 100) : 0;
                                const barW = Math.round((s.count / maxCount) * 100);
                                return (
                                    <div key={s.source} style={{
                                        background: '#fafafa',
                                        border: '1.5px solid rgba(0,0,0,.07)',
                                        borderRadius: 16,
                                        padding: '14px 16px',
                                        display: 'flex',
                                        flexDirection: 'column',
                                        gap: 10,
                                        opacity: animated ? 1 : 0,
                                        transform: animated ? 'translateY(0)' : 'translateY(12px)',
                                        transition: `opacity .4s ease ${0.58 + i * 0.06}s, transform .4s ease ${0.58 + i * 0.06}s`,
                                    }}>
                                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                                <div style={{ width: 36, height: 36, borderRadius: 10, background: meta.color + '18', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem' }}>
                                                    {meta.icon}
                                                </div>
                                                <div>
                                                    <div style={{ fontWeight: 800, fontSize: '.9rem', color: 'var(--text)' }}>{meta.label}</div>
                                                    <div style={{ fontSize: '.72rem', color: 'var(--muted)', fontWeight: 600 }}>{pct}% dari total</div>
                                                </div>
                                            </div>
                                            <div style={{ fontFamily: 'Nunito', fontWeight: 900, fontSize: '1.3rem', color: meta.color }}>{s.count}</div>
                                        </div>
                                        <div style={{ background: 'rgba(0,0,0,.07)', borderRadius: 100, height: 6, overflow: 'hidden' }}>
                                            <div style={{
                                                height: '100%',
                                                width: animated ? `${barW}%` : '0%',
                                                background: `linear-gradient(90deg, ${meta.color}bb, ${meta.color})`,
                                                borderRadius: 100,
                                                transition: `width .8s cubic-bezier(.34,1.56,.64,1) ${0.6 + i * 0.06}s`,
                                            }} />
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    );
                })()}
            </div>

            {/* Recent Orders */}
            <div className="dash-card" style={{ opacity: animated ? 1 : 0, transform: animated ? 'translateY(0)' : 'translateY(20px)', transition: 'opacity .4s ease .55s, transform .4s ease .55s' }}>
                <div className="dash-card-header">
                    <div>
                        <div className="dash-card-title">🛒 Order Terbaru</div>
                        <div className="dash-card-sub">5 order paling baru masuk</div>
                    </div>
                    <Link href="/admin/orders" style={{ fontSize: '.82rem', color: 'var(--clay-orange)', fontWeight: 700, textDecoration: 'none' }}>Lihat semua →</Link>
                </div>

                {recent.length === 0 ? (
                    <div className="dash-empty">
                        <div style={{ fontSize: '2.5rem', marginBottom: 12 }}>📭</div>
                        <p>Belum ada order masuk</p>
                    </div>
                ) : (
                    <div style={{ overflowX: 'auto', WebkitOverflowScrolling: 'touch', paddingBottom: '10px' }}>
                        <table className="dash-table" style={{ minWidth: '700px' }}>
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
                                    <tr key={o._id} style={{ cursor: 'pointer' }} onClick={() => router.push('/admin/orders')}>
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
