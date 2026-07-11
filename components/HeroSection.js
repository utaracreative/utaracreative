'use client';
import { useEffect, useRef, useState } from 'react';
import StatCard from './StatCard';

const PLATFORMS = [
    { name: 'TikTok', color: '#010101', emoji: '🎵' },
    { name: 'Instagram', color: '#E1306C', emoji: '📸' },
    { name: 'YouTube', color: '#FF0000', emoji: '▶️' },
    { name: 'Facebook', color: '#1877F2', emoji: '👍' },
    { name: 'FB PRO', color: '#0866ff', emoji: '💰' },
];

/**
 * Hero section dengan statistik counter, trust bar, dan deteksi UTM source.
 * Client component karena memerlukan IntersectionObserver untuk stats counter
 * dan useEffect untuk deteksi source.
 */
export default function HeroSection({ pricing }) {
    const [statsVisible, setStatsVisible] = useState(false);
    const statsRef = useRef(null);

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
            {/* Wool blobs */}
            <div className="wool-blob wool-blob-1" />
            <div className="wool-blob wool-blob-2" />
            <div className="wool-blob wool-blob-3" />

            <div className="hero-badge" style={{ position: 'relative', zIndex: 1 }}>
                <span className="hero-badge-dot" />
                🔥 Batch 5 · Tersisa <strong style={{ color: '#9b2020' }}>&nbsp;{pricing.seatTersisa} dari {pricing.seatTotal} Seat&nbsp;</strong>
            </div>

            <h1 className="clay-headline" style={{ position: 'relative', zIndex: 1, lineHeight: 1.15, marginBottom: '24px' }}>
                Satu Skill AI yang Bikin<br />
                Kontenmu <strong>Jutaan View</strong> dan<br />
                <span className="text-gradient-primary">Hasilkan Uang Nyata</span>
            </h1>

            <p className="hero-sub" style={{ position: 'relative', zIndex: 1 }}>
                Bergabung bersama <strong>1.000+ member</strong> yang sudah membuktikan. Pelajari cara produksi konten viral dengan AI, monetisasi dari FB PRO, endorse, hingga jasa konten — hanya dari HP kamu.
            </p>

            <div className="hero-btns" style={{ position: 'relative', zIndex: 1 }}>
                <a href="#pricing" className="btn-clay btn-primary btn-pulse">Saya Mau Daftar Sekarang</a>
                <a href="#modules" className="btn-clay btn-secondary">Lihat Kurikulum</a>
            </div>

            {/* Stats */}
            <div className="stats" ref={statsRef} style={{ position: 'relative', zIndex: 1 }}>
                {[
                    { num: 1000, suffix: '+', label: 'Member Aktif' },
                    { num: 100, suffix: 'M+', label: 'Total View Alumni' },
                    { num: 4.9, suffix: ' ⭐', label: 'Rating Kelas', isFloat: true },
                    { num: 1200, prefix: '$', label: 'Avg Income/Bulan' },
                ].map(s => (
                    <StatCard key={s.label} {...s} started={statsVisible} />
                ))}
            </div>

            {/* Trust bar */}
            <div className="trust-bar" style={{ position: 'relative', zIndex: 1 }}>
                <div className="trust-label">Platform yang diajarkan:</div>
                <div className="trust-logos">
                    {PLATFORMS.map(p => (
                        <div key={p.name} className="trust-badge" style={{ '--p-color': p.color }}>
                            {p.name}
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
