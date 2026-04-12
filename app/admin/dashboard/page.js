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
    const [bankStats, setBankStats] = useState([]);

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

            setStats(prev => ({ ...prev, ...(data.stats || {}) }));
            setChartData(data.chart || []);
            setPeriod(data.period || { revenue: 0, orders: 0 });
            setRecent(data.recent || []);
            setSourceStats(data.sourceStats || []);
            setBankStats(data.bankStats || []);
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

    const IconBox = () => <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path><polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline><line x1="12" y1="22.08" x2="12" y2="12"></line></svg>;
    const IconClock = () => <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>;
    const IconCheck = () => <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>;
    const IconX = () => <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="15" y1="9" x2="9" y2="15"></line><line x1="9" y1="9" x2="15" y2="15"></line></svg>;

    const statCards = [
        { label: 'Total Order', val: stats.total, icon: <IconBox />, gradient: 'linear-gradient(135deg, #4d96ff 0%, #845ef7 100%)', shadow: 'rgba(77,150,255,.35)', bg: '#eef3ff', link: '/admin/orders?status=all' },
        { label: 'Menunggu', val: stats.pending, icon: <IconClock />, gradient: 'linear-gradient(135deg, #ff9f43 0%, #ff6b6b 100%)', shadow: 'rgba(255,159,67,.35)', bg: '#fff8ed', link: '/admin/orders?status=pending' },
        { label: 'Disetujui', val: stats.approved, icon: <IconCheck />, gradient: 'linear-gradient(135deg, #6bcb77 0%, #38d9a9 100%)', shadow: 'rgba(107,203,119,.35)', bg: '#edfff4', link: '/admin/orders?status=approved' },
        { label: 'Ditolak', val: stats.rejected, icon: <IconX />, gradient: 'linear-gradient(135deg, #ff6b6b 0%, #ff6b9d 100%)', shadow: 'rgba(255,107,107,.35)', bg: '#ffeaea', link: '/admin/orders?status=rejected' },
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
            <style>{`
            @media (max-width: 768px) {
                .dash-stats-grid {
                    grid-template-columns: repeat(4, 1fr) !important;
                    gap: 6px !important;
                }
                .dash-stat-card-bento {
                    padding: 10px 4px !important;
                    border-radius: 12px !important;
                }
                .dash-stat-top-row {
                    flex-direction: column !important;
                    justify-content: center !important;
                    gap: 4px !important;
                    margin-bottom: 6px !important;
                }
                .dash-stat-label-text {
                    font-size: 0.5rem !important;
                    letter-spacing: 0px !important;
                    text-align: center;
                    line-height: 1.1;
                    width: 100%;
                }
                .dash-stat-icon-wrap {
                    width: 20px !important;
                    height: 20px !important;
                    border-radius: 6px !important;
                    box-shadow: none !important;
                    margin: 0 auto;
                }
                .dash-stat-icon-wrap svg {
                    width: 12px;
                    height: 12px;
                }
                .dash-stat-num-text {
                    font-size: 1.1rem !important;
                    text-align: center;
                    width: 100%;
                }
                .dash-stat-glow {
                    display: none !important;
                }
            }
            `}</style>
            <div className="dash-stats-grid">
                {statCards.map((s, i) => (
                    <Link
                        key={s.label}
                        href={s.link}
                        className="dash-stat-card dash-stat-card-bento"
                        style={{
                            '--card-shadow': s.shadow,
                            opacity: animated ? 1 : 0,
                            transform: animated ? 'translateY(0)' : 'translateY(20px)',
                            transition: `opacity .4s ease ${i * 0.08}s, transform .4s ease ${i * 0.08}s`,
                            textDecoration: 'none',
                            cursor: 'pointer',
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'stretch',
                            padding: '16px 20px',
                            gap: 0,
                            position: 'relative',
                            background: s.bg,
                            border: '1px solid rgba(255, 255, 255, 0.6)',
                            boxShadow: '0 4px 20px rgba(0,0,0,0.04), inset 0 2px 10px rgba(255,255,255,0.8)',
                            borderRadius: '20px',
                            overflow: 'hidden'
                        }}
                    >
                        {/* Top Row: Label & Icon */}
                        <div className="dash-stat-top-row" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, zIndex: 1, position: 'relative' }}>
                            <div className="dash-stat-label-text" style={{ fontSize: '.7rem', fontWeight: 800, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '1px' }}>
                                {s.label}
                            </div>
                            <div className="dash-stat-icon-wrap" style={{ width: 38, height: 38, borderRadius: 12, background: s.gradient, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.1rem', boxShadow: `0 6px 12px ${s.shadow}`, color: '#fff' }}>
                                <span>{s.icon}</span>
                            </div>
                        </div>

                        {/* Bottom Row: Number */}
                        <div style={{ position: 'relative', zIndex: 1 }}>
                            <div className="dash-stat-num-text" style={{ fontFamily: '"Nunito", sans-serif', fontSize: '1.8rem', fontWeight: 900, color: 'var(--text)', lineHeight: 1 }}>
                                {(s.val ?? 0).toLocaleString('id-ID')}
                            </div>
                        </div>

                        {/* Aesthetic Glowing Orb */}
                        <div style={{
                            position: 'absolute',
                            right: -15,
                            bottom: -15,
                            width: 100,
                            height: 100,
                            background: s.gradient,
                            opacity: 0.08,
                            filter: 'blur(16px)',
                            borderRadius: '50%',
                            zIndex: 0,
                            transition: 'transform 0.4s ease'
                        }} className="dash-stat-glow" />
                    </Link>
                ))}
            </div>

            {/* Revenue Banner */}
            <div className="dash-revenue" style={{ opacity: animated ? 1 : 0, transform: animated ? 'translateY(0)' : 'translateY(20px)', transition: 'opacity .4s ease .35s, transform .4s ease .35s', position: 'relative' }}>
                <div style={{ position: 'relative', zIndex: 2 }}>
                    {/* All Time Revenue */}
                    <div className="dash-revenue-left">
                        <div className="dash-revenue-label" style={{ color: 'rgba(255,255,255,0.7)', fontWeight: 800, textTransform: 'uppercase', marginBottom: 4 }}>💰 TOTAL PROFIT</div>
                        <div className="dash-revenue-val" style={{ fontSize: '2.5rem', lineHeight: 1.1, marginBottom: 4 }}>{fmtRp(stats.revenue)}</div>
                        <div className="dash-revenue-sub" style={{ opacity: 0.7, fontSize: '.8rem', marginBottom: 20 }}>Dari {stats.approved} order yang disetujui</div>
                        
                        {/* Daily Metrics Row */}
                        {(() => {
                            const tr = stats.todayRevenue || 0;
                            const yr = stats.yesterdayRevenue || 0;
                            let pctStr = '';
                            let isUp = true;
                            if (yr === 0) {
                                if (tr > 0) { pctStr = '+100%'; isUp = true; }
                                else { pctStr = '0%'; isUp = true; }
                            } else {
                                const diff = tr - yr;
                                const pct = Math.round((diff / yr) * 100);
                                isUp = diff >= 0;
                                pctStr = (isUp ? '+' : '') + pct + '%';
                            }
                            const badgeBg = isUp ? 'rgba(46, 213, 115, 0.2)' : 'rgba(255, 71, 87, 0.2)';
                            const badgeCol = isUp ? '#2ed573' : '#ff4757';
                            
                            return (
                                <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'stretch' }}>
                                    {/* Hari Ini Pill */}
                                    <div style={{ background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.15)', padding: '8px 14px', borderRadius: 10, display: 'flex', alignItems: 'center', gap: 10 }}>
                                        <div style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.7)', fontWeight: 800, letterSpacing: '0.5px' }}>HARI INI</div>
                                        <div style={{ color: '#2ed573', fontWeight: 900, fontSize: '1.05rem', fontFamily: 'Nunito' }}>+ {fmtRp(tr)}</div>
                                        <div style={{ background: badgeBg, color: badgeCol, padding: '2px 6px', borderRadius: 6, fontSize: '.7rem', fontWeight: 900, display: 'flex', alignItems: 'center', gap: 4 }}>
                                            {isUp ? '↗' : '↘'} {pctStr}
                                        </div>
                                    </div>
                                    
                                    {/* Kemarin Pill */}
                                    <div style={{ background: 'rgba(0,0,0,0.15)', border: '1px solid rgba(255,255,255,0.05)', padding: '8px 14px', borderRadius: 10, display: 'flex', alignItems: 'center', gap: 10 }}>
                                        <div style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.6)', fontWeight: 800, letterSpacing: '0.5px' }}>KEMARIN</div>
                                        <div style={{ color: 'rgba(255,255,255,0.9)', fontWeight: 800, fontSize: '1.05rem', fontFamily: 'Nunito' }}>{fmtRp(yr)}</div>
                                    </div>
                                </div>
                            );
                        })()}
                    </div>
                </div>
                
                <div className="dash-revenue-orb" style={{ right: -40, opacity: 0.4 }} aria-hidden><span>💰</span></div>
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
                    ) : (() => {
                        const maxScale = Math.max(...chartData.map(d => Math.max(d.orders, d.closings)), 1);
                        return (
                            <div className="dash-chart" style={{ gap: chartData.length > 14 ? 4 : 8 }}>
                                {chartData.map((d, i) => {
                                    const ho = (d.orders / maxScale) * 100;
                                    const hc = (d.closings / maxScale) * 100;
                                    const crRate = d.orders > 0 ? Math.round((d.closings / d.orders) * 100) : 0;
                                    const isLowCr = d.orders > 0 && crRate < 60;
                                    return (
                                        <div key={i} className="dash-bar-col" style={{ gap: 8 }}>
                                            <div className="dash-bar-tooltip" style={{ width: 145 }}>
                                                <strong>{d.date}</strong>
                                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '.75rem' }}><span>Masuk:</span> <b>{d.orders}</b></div>
                                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '.75rem', color: '#6bcb77' }}><span>Closing:</span> <b>{d.closings}</b></div>
                                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '.75rem', color: isLowCr ? '#ff4757' : '#fca311' }}><span>Rate:</span> <b>{crRate}%</b></div>
                                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '.75rem', color: '#845ef7', marginTop: 4, paddingTop: 4, borderTop: '1px solid rgba(255,255,255,.2)' }}><span>Revenue:</span> <b>{fmtRp(d.revenue)}</b></div>
                                            </div>
                                            
                                            {/* Bar Container */}
                                            <div style={{ position: 'relative', height: '100%', width: chartData.length > 14 ? 16 : 28, display: 'flex', alignItems: 'flex-end', justifyContent: 'center' }}>
                                                {/* Order Background Pill (Outer) */}
                                                <div
                                                    style={{
                                                        position: 'absolute',
                                                        bottom: 0,
                                                        width: '100%',
                                                        background: 'rgba(77, 150, 255, 0.12)', // Light blue tint
                                                        border: '1px solid rgba(77, 150, 255, 0.2)', // Subtle border
                                                        borderRadius: '6px',
                                                        height: animated ? `${Math.max(ho, d.orders > 0 ? 4 : 2)}%` : '2%',
                                                        transition: `height .8s cubic-bezier(.34,1.56,.64,1) ${i * 0.03}s`,
                                                    }}
                                                />
                                                {/* Closing Gradient Pill (Inner) */}
                                                <div
                                                    style={{
                                                        position: 'absolute',
                                                        bottom: 0,
                                                        width: '60%', // Thinner than outer bar
                                                        background: isLowCr ? 'linear-gradient(180deg, #ff6b6b 0%, #ff4757 100%)' : 'linear-gradient(180deg, #c77dff 0%, #845ef7 100%)',
                                                        borderRadius: '4px',
                                                        boxShadow: d.closings > 0 ? (isLowCr ? '0 4px 12px rgba(255, 71, 87, 0.4)' : '0 4px 12px rgba(132, 94, 247, 0.4)') : 'none',
                                                        height: animated ? `${Math.max(hc, d.closings > 0 ? 6 : 2)}%` : '2%',
                                                        opacity: d.closings > 0 ? 1 : 0.15,
                                                        zIndex: 2,
                                                        transition: `height .8s cubic-bezier(.34,1.56,.64,1) ${i * 0.03 + 0.1}s`,
                                                    }}
                                                />
                                            </div>
                                            <div className="dash-bar-label" style={{ fontSize: chartData.length > 14 ? '.55rem' : '.68rem', fontWeight: 700, color: '#888' }}>{d.date.split(' ')[0]}</div>
                                        </div>
                                    );
                                })}
                            </div>
                        );
                    })()}
                </div>

                {/* Quick Stats */}
                <div className="dash-quick-stats" style={{ opacity: animated ? 1 : 0, transform: animated ? 'translateY(0)' : 'translateY(20px)', transition: 'opacity .4s ease .5s, transform .4s ease .5s' }}>
                    <div className="dash-card" style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                        <div className="dash-card-header">
                            <div className="dash-card-title">🔢 Ringkasan</div>
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 10, padding: '4px 0 16px' }}>
                            {[
                                { label: 'Masuk Hari Ini', val: stats.todayTotal, icon: '🔥', color: '#ff4757' },
                                { label: 'Lunas Hari Ini', val: stats.todayApproved, icon: '✨', color: '#2ed573' },
                                { label: 'CR Hari Ini', val: stats.todayTotal > 0 ? `${Math.round((stats.todayApproved / stats.todayTotal) * 100)}%` : '0%', icon: '🚀', color: '#fca311' },
                                { label: `Masuk ${periodLabel}`, val: period.orders, icon: '🛒', color: '#ff9f43' },
                                { label: `Lunas ${periodLabel}`, val: period.closings || 0, icon: '✅', color: '#4d96ff' },
                                { label: `Rate ${periodLabel}`, val: period.orders > 0 ? `${Math.round(((period.closings || 0) / period.orders) * 100)}%` : '0%', icon: '📈', color: '#845ef7' },
                                { label: 'Rata-rata/Order', val: stats.approved > 0 ? fmtRp(Math.round(stats.revenue / stats.approved)) : 'Rp 0', icon: '💵', color: '#6bcb77' },
                            ].map((item, i) => (
                                <div key={item.label} style={{
                                    background: '#fafafa',
                                    border: '1px solid rgba(0,0,0,0.06)',
                                    borderRadius: 14,
                                    padding: '12px 14px',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    position: 'relative',
                                    overflow: 'hidden',
                                    gridColumn: i === 6 ? '1 / -1' : 'auto'
                                }}>
                                    <div style={{ fontSize: '.68rem', color: 'var(--muted)', fontWeight: 800, textTransform: 'uppercase', marginBottom: 2, position: 'relative', zIndex: 1 }}>{item.label}</div>
                                    <div style={{ fontFamily: 'Nunito', fontSize: '1.25rem', fontWeight: 900, color: item.color, position: 'relative', zIndex: 1 }}>{item.val}</div>
                                    
                                    {/* Watermark Icon */}
                                    <div style={{ position: 'absolute', right: -6, bottom: -10, fontSize: '2.8rem', opacity: 0.08, zIndex: 0, filter: 'grayscale(100%)' }}>
                                        {item.icon}
                                    </div>
                                </div>
                            ))}
                        </div>
                        <Link href="/admin/orders" className="dash-view-all">Kelola Semua Order →</Link>
                    </div>
                </div>
            </div>

            <div className="dash-row" style={{ alignItems: 'flex-start' }}>
            {/* Lead Source Breakdown */}
            <div className="dash-card" style={{ flex: 1, opacity: animated ? 1 : 0, transform: animated ? 'translateY(0)' : 'translateY(20px)', transition: 'opacity .4s ease .58s, transform .4s ease .58s' }}>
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
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, padding: '4px 0 8px' }}>
                            {sourceStats.map((s, i) => {
                                const meta = SOURCE_META[s.source] || { icon: '🔗', label: s.source.charAt(0).toUpperCase() + s.source.slice(1), color: '#845ef7' };
                                const pct = total > 0 ? Math.round((s.count / total) * 100) : 0;
                                const barW = Math.round((s.count / maxCount) * 100);
                                return (
                                    <div key={s.source} style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: 12,
                                        opacity: animated ? 1 : 0,
                                        transform: animated ? 'translateY(0)' : 'translateY(12px)',
                                        transition: `opacity .3s ease ${0.58 + i * 0.04}s, transform .3s ease ${0.58 + i * 0.04}s`,
                                        padding: '4px 0'
                                    }}>
                                        <div style={{ width: 30, height: 30, borderRadius: 8, background: meta.color + '15', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1rem', flexShrink: 0 }}>
                                            {meta.icon}
                                        </div>
                                        <div style={{ fontWeight: 800, fontSize: '.8rem', color: 'var(--text)', width: 85, flexShrink: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                            {meta.label}
                                        </div>
                                        {/* Horizontal Bar */}
                                        <div style={{ flex: 1, background: 'rgba(0,0,0,.05)', borderRadius: 100, height: 6, overflow: 'hidden' }}>
                                            <div style={{
                                                height: '100%',
                                                width: animated ? `${barW}%` : '0%',
                                                background: `linear-gradient(90deg, ${meta.color}99, ${meta.color})`,
                                                borderRadius: 100,
                                                borderTopRightRadius: barW === 100 ? 100 : 0,
                                                borderBottomRightRadius: barW === 100 ? 100 : 0,
                                                transition: `width .8s cubic-bezier(.34,1.56,.64,1) ${0.6 + i * 0.05}s`,
                                            }} />
                                        </div>
                                        <div style={{ display: 'flex', alignItems: 'flex-end', flexDirection: 'column', width: 45, flexShrink: 0 }}>
                                            <div style={{ fontFamily: 'Nunito', fontWeight: 900, fontSize: '1rem', color: meta.color, lineHeight: 1 }}>{s.count}</div>
                                            <div style={{ fontSize: '.65rem', color: 'var(--muted)', fontWeight: 700, marginTop: 2 }}>{pct}%</div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    );
                })()}
            </div>

            {/* Bank Popularity */}
            <div className="dash-card" style={{ flex: 2, opacity: animated ? 1 : 0, transform: animated ? 'translateY(0)' : 'translateY(20px)', transition: 'opacity .4s ease .6s, transform .4s ease .6s', overflow: 'hidden' }}>
                <div className="dash-card-header">
                    <div>
                        <div className="dash-card-title">🏦 Bank Terpopuler</div>
                        <div className="dash-card-sub">Pilihan pembayaran pembeli</div>
                    </div>
                </div>
                {bankStats.length === 0 ? (
                    <div className="dash-empty">
                        <div style={{ fontSize: '2.5rem', marginBottom: 12 }}>🏦</div>
                        <p>Belum ada data</p>
                    </div>
                ) : (
                    <div style={{ overflowX: 'auto', margin: '0 -20px -20px -20px', padding: '0 20px 20px 20px' }}>
                        <table className="dash-table" style={{ width: '100%', minWidth: '420px', fontSize: '.85rem' }}>
                            <thead>
                                <tr>
                                    <th>Nama Bank</th>
                                    <th style={{ textAlign: 'center' }}>Hari Ini</th>
                                    <th style={{ textAlign: 'center' }}>7 Hari</th>
                                    <th style={{ textAlign: 'center' }}>Bulan Ini</th>
                                    <th style={{ textAlign: 'center' }}>Lifetime</th>
                                </tr>
                            </thead>
                            <tbody>
                                {bankStats.map((b) => (
                                    <tr key={b.bankName}>
                                        <td style={{ fontWeight: 800 }}>{b.bankName}</td>
                                        <td style={{ textAlign: 'center', color: b.today > 0 ? '#4d96ff' : 'var(--muted)', fontWeight: b.today > 0 ? 800 : 500 }}>{b.today}</td>
                                        <td style={{ textAlign: 'center', color: b.week > 0 ? '#ff9f43' : 'var(--muted)', fontWeight: b.week > 0 ? 800 : 500 }}>{b.week}</td>
                                        <td style={{ textAlign: 'center', color: b.month > 0 ? '#6bcb77' : 'var(--muted)', fontWeight: b.month > 0 ? 800 : 500 }}>{b.month}</td>
                                        <td style={{ textAlign: 'center', fontWeight: 800 }}>{b.lifetime}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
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
