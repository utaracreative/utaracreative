'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import StatCard from './StatCard';

const PLATFORMS = [
    { name: 'FB PRO', color: '#0866ff', emoji: '💰' },
    { name: 'TikTok', color: '#010101', emoji: '🎵' },
    { name: 'Instagram', color: '#E1306C', emoji: '📸' },
    { name: 'YouTube', color: '#FF0000', emoji: '▶️' },
    { name: 'Facebook', color: '#1877F2', emoji: '👍' },
];

/**
 * Hero section dengan statistik counter, trust bar, dan deteksi UTM source.
 * Client component karena memerlukan IntersectionObserver untuk stats counter
 * dan useEffect untuk deteksi source.
 */
export default function HeroSection({ pricing }) {
    const [statsVisible, setStatsVisible] = useState(false);
    const statsRef = useRef(null);
    const fmtRp = n => 'Rp ' + Number(n).toLocaleString('id-ID');

    // Smart source detection: auto-detect platform from URL params, referer, UA
    useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        const ref = document.referrer || '';
        const ua = navigator.userAgent || '';

        let src = params.get('utm_source') || params.get('source');

        if (!src) {
            if (params.get('fbclid')) src = 'facebook';
            else if (params.get('ttclid')) src = 'tiktok';
            else if (params.get('gclid') || params.get('gad_source')) src = 'google';
            else if (params.get('igshid') || params.get('igsh')) src = 'instagram';
        }

        if (!src) {
            if (/\bFBAN\/|FBAN\/|FBAV\/|FB_IAB|Instagram/.test(ua) && /Instagram/.test(ua)) src = 'instagram';
            else if (/\bFBAN\/|FBAN\/|FBAV\/|FB_IAB/.test(ua)) src = 'facebook';
            else if (/musical_ly|BytedanceWebview|TikTok/.test(ua)) src = 'tiktok';
        }

        if (!src) {
            if (/facebook\.com|fb\.com/.test(ref)) src = 'facebook';
            else if (/instagram\.com/.test(ref)) src = 'instagram';
            else if (/tiktok\.com/.test(ref)) src = 'tiktok';
            else if (/google\.com|google\.co/.test(ref)) src = 'google';
            else if (/youtube\.com|youtu\.be/.test(ref)) src = 'youtube';
            else if (/twitter\.com|t\.co/.test(ref)) src = 'twitter';
            else if (/whatsapp\.com/.test(ref)) src = 'whatsapp';
        }

        if (src) {
            sessionStorage.setItem('utm_source', src.toLowerCase());
        }
    }, []);

    // Stats counter trigger
    useEffect(() => {
        const el = statsRef.current;
        if (!el) return;
        const obs = new IntersectionObserver(([entry]) => {
            if (entry.isIntersecting) { setStatsVisible(true); obs.disconnect(); }
        }, { threshold: 0.3 });
        obs.observe(el);
        return () => obs.disconnect();
    }, []);

    return (
        <section className="hero">
            {/* Ambient Background Blobs */}
            <div className="wool-blob wool-blob-1" />
            <div className="wool-blob wool-blob-2" />
            <div className="wool-blob wool-blob-3" />

            <div className="hero-badge" style={{ position: 'relative', zIndex: 1 }}>
                <span className="hero-badge-dot" />
                🔥 {pricing.badgeText || 'Batch 6 Dibuka'} · Tersisa <strong>&nbsp;{pricing.seatTersisa} dari {pricing.seatTotal} Slot&nbsp;</strong>
            </div>

            <h1 className="clay-headline" style={{ position: 'relative', zIndex: 1, lineHeight: 1.15, marginBottom: '20px' }}>
                Bikin Video AI <strong>Jutaan View</strong> &<br />
                <span className="text-gradient-primary">Gajian Dollar Tiap Bulan</span>
            </h1>

            <p className="hero-sub" style={{ position: 'relative', zIndex: 1 }}>
                Formula praktis bikin konten faceless (tanpa rekam wajah) dengan AI. Monetisasi dari FB PRO & endorse — <strong>cukup modal HP dari rumah</strong>.
            </p>

            <div className="hero-btns" style={{ position: 'relative', zIndex: 1 }}>
                <Link
                    href="/checkout"
                    prefetch={false}
                    className="btn-clay btn-primary btn-pulse"
                >
                    ⚡ Daftar Sekarang — {fmtRp(pricing.hargaPromo)}
                </Link>
                <a href="#hasil" className="btn-clay btn-secondary">
                    📺 Lihat Bukti & Modul ↓
                </a>
            </div>

            {/* Quick Trust Highlights */}
            <div className="hero-trust-pills" style={{ position: 'relative', zIndex: 1 }}>
                <span className="hero-trust-pill">⚡ Akses Langsung Dikirim</span>
                <span className="hero-trust-pill">📱 Cukup Modal HP</span>
                <span className="hero-trust-pill">🛡️ Garansi Uang Kembali</span>
            </div>

            {/* Stats */}
            <div className="stats" ref={statsRef} style={{ position: 'relative', zIndex: 1 }}>
                {[
                    { num: 1200, suffix: '+', label: 'Member Aktif' },
                    { num: 100, suffix: 'M+', label: 'Total Views' },
                    { num: 4.9, suffix: ' ⭐', label: 'Rating Kelas', isFloat: true },
                    { num: 1200, prefix: '$', suffix: '+', label: 'Avg Earning/Bulan' },
                ].map(s => (
                    <StatCard key={s.label} {...s} started={statsVisible} />
                ))}
            </div>

            {/* Trust bar */}
            <div className="trust-bar" style={{ position: 'relative', zIndex: 1 }}>
                <div className="trust-label">Platform yang dipelajari:</div>
                <div className="trust-logos">
                    {PLATFORMS.map(p => (
                        <div key={p.name} className="trust-badge" style={{ '--p-color': p.color }}>
                            <span>{p.emoji}</span> {p.name}
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
