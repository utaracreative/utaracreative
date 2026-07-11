'use client';
import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';

const DEFAULT_VIDEOS = [
    { label: 'Video AI Cinematic - Behind-the-scenes travel', src: null, placeholder: '🎬', views: '8.2 Juta', gradient: 'linear-gradient(140deg, #ff6b6b 0%, #ff9f43 100%)' },
    { label: 'Tutorial: 1 Prompt jadi 10 Konten', src: null, placeholder: '🎥', views: '4.7 Juta', gradient: 'linear-gradient(140deg, #4d96ff 0%, #845ef7 100%)' },
    { label: 'Hasil nyata: 8 Juta View dari AI', src: null, placeholder: '🚀', views: '12.1 Juta', gradient: 'linear-gradient(140deg, #20c997 0%, #6bcb77 100%)' },
];

/**
 * Komponen Video Showcase + Member Results.
 * Client component karena membutuhkan state untuk lazy-load iframe,
 * auto-scroll, dan hover detection.
 */
export default function VideoShowcase({ customVideos: initialVideos, customThumbs: initialThumbs }) {
    const [customVideos] = useState(initialVideos || ['', '', '']);
    const [customThumbs] = useState(initialThumbs || ['', '', '']);
    const [loadVidIframe, setLoadVidIframe] = useState({});
    const videoScrollRef = useRef(null);
    const [isVideoHovered, setIsVideoHovered] = useState(false);
    const memberScrollRef = useRef(null);
    const [isMemberHovered, setIsMemberHovered] = useState(false);

    // Video auto-scroll — defer until page is idle to avoid TBT
    useEffect(() => {
        let frameId;
        let cleanup = false;

        const startScroll = () => {
            const el = videoScrollRef.current;
            if (!el || window.innerWidth > 768 || cleanup) return;

            let exactScroll = el.scrollLeft;
            const scroll = () => {
                if (cleanup) return;
                if (!isVideoHovered) {
                    if (Math.abs(exactScroll - el.scrollLeft) > 2) exactScroll = el.scrollLeft;
                    exactScroll += 0.5;
                    el.scrollLeft = Math.floor(exactScroll);
                    if (el.scrollLeft >= el.scrollWidth - el.clientWidth - 1) {
                        exactScroll = 0;
                        el.scrollLeft = 0;
                    }
                } else {
                    exactScroll = el.scrollLeft;
                }
                frameId = requestAnimationFrame(scroll);
            };
            frameId = requestAnimationFrame(scroll);
        };

        const idle = typeof requestIdleCallback !== 'undefined'
            ? requestIdleCallback(startScroll, { timeout: 2000 })
            : setTimeout(startScroll, 1500);

        return () => {
            cleanup = true;
            cancelAnimationFrame(frameId);
            typeof requestIdleCallback !== 'undefined' ? cancelIdleCallback(idle) : clearTimeout(idle);
        };
    }, [isVideoHovered]);

    // Member Results auto-scroll — defer until page is idle
    useEffect(() => {
        let frameId;
        let cleanup = false;

        const startScroll = () => {
            const el = memberScrollRef.current;
            if (!el || window.innerWidth > 768 || cleanup) return;

            let exactScroll = el.scrollLeft;
            const scroll = () => {
                if (cleanup) return;
                if (!isMemberHovered) {
                    if (Math.abs(exactScroll - el.scrollLeft) > 2) exactScroll = el.scrollLeft;
                    exactScroll += 0.5;
                    el.scrollLeft = Math.floor(exactScroll);
                    if (el.scrollLeft >= el.scrollWidth - el.clientWidth - 1) {
                        exactScroll = 0;
                        el.scrollLeft = 0;
                    }
                } else {
                    exactScroll = el.scrollLeft;
                }
                frameId = requestAnimationFrame(scroll);
            };
            frameId = requestAnimationFrame(scroll);
        };

        const idle = typeof requestIdleCallback !== 'undefined'
            ? requestIdleCallback(startScroll, { timeout: 2500 })
            : setTimeout(startScroll, 2000);

        return () => {
            cleanup = true;
            cancelAnimationFrame(frameId);
            typeof requestIdleCallback !== 'undefined' ? cancelIdleCallback(idle) : clearTimeout(idle);
        };
    }, [isMemberHovered]);

    return (
        <>
            <div className="section-tag">Lihat Sendiri Buktinya</div>
            <h2 className="section-title">Ini Hasil Nyata<br />dari Konten Buatan AI</h2>
            <p className="section-sub">Video-video ini dibuat 100% dengan tools AI yang kamu pelajari di kelas. Tanpa kamera. Tanpa studio.</p>
            <div
                className="video-grid-wrap"
                ref={videoScrollRef}
                onMouseEnter={() => setIsVideoHovered(true)}
                onMouseLeave={() => setIsVideoHovered(false)}
                onTouchStart={() => setIsVideoHovered(true)}
                onTouchEnd={() => setIsVideoHovered(false)}
            >
                <div className="video-grid">
                    {DEFAULT_VIDEOS.map((v, i) => {
                        const actualSrc = customVideos[i] || v.src;
                        const thumbSrc = customThumbs[i] || '';

                        // Parse Instagram links
                        let isIg = actualSrc && (actualSrc.includes('instagram.com') || actualSrc.includes('instagr.am'));
                        let igEmbedUrl = actualSrc;
                        if (isIg) {
                            try {
                                const urlObj = new URL(actualSrc);
                                let pathname = urlObj.pathname.replace(/\/$/, "");
                                if (!pathname.includes('/embed')) pathname += '/embed';
                                igEmbedUrl = `https://www.instagram.com${pathname}?hidecaption=true`;
                            } catch (e) { }
                        }

                        // Parse YouTube links
                        let isYt = actualSrc && (actualSrc.includes('youtube.com') || actualSrc.includes('youtu.be'));
                        let ytEmbedUrl = actualSrc;
                        let videoId = null;
                        if (isYt) {
                            try {
                                if (actualSrc.includes('youtu.be/')) {
                                    videoId = actualSrc.split('youtu.be/')[1]?.split('?')[0];
                                } else if (actualSrc.includes('watch?v=')) {
                                    videoId = new URL(actualSrc).searchParams.get('v');
                                } else if (actualSrc.includes('/shorts/')) {
                                    videoId = actualSrc.split('/shorts/')[1]?.split('?')[0];
                                } else if (actualSrc.includes('/embed/')) {
                                    videoId = actualSrc.split('/embed/')[1]?.split('?')[0];
                                }

                                if (videoId) {
                                    ytEmbedUrl = `https://www.youtube.com/embed/${videoId}?controls=0&modestbranding=1&rel=0&showinfo=0`;
                                }
                            } catch (e) { }
                        }

                        return (
                            <div key={i} className={`video-card ${actualSrc ? '' : 'unclickable-video'}`} style={{ '--vgradient': v.gradient }}>
                                {actualSrc ? (
                                    isIg ? (
                                        thumbSrc ? (
                                            <a
                                                href={actualSrc}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                style={{ display: 'block', width: '100%', height: '100%', position: 'relative', textDecoration: 'none' }}
                                            >
                                                <img src={thumbSrc} alt={v.label} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                                <div style={{
                                                    position: 'absolute', inset: 0,
                                                    background: 'linear-gradient(to top, rgba(0,0,0,.6) 0%, transparent 50%)',
                                                    display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', alignItems: 'center',
                                                    padding: '16px 12px', boxSizing: 'border-box',
                                                }}>
                                                    <div style={{
                                                        width: 52, height: 52, borderRadius: '50%',
                                                        background: 'linear-gradient(135deg,#f9ce34,#ee2a7b,#6228d7)',
                                                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                        fontSize: '1.3rem', marginBottom: 8, boxShadow: '0 4px 16px rgba(0,0,0,.4)',
                                                    }}>▶</div>
                                                    <span style={{ color: '#fff', fontWeight: 800, fontSize: '.78rem', textAlign: 'center' }}>Tonton Reels</span>
                                                    <span style={{ color: 'rgba(255,255,255,.7)', fontSize: '.68rem' }}>👁 {v.views} views</span>
                                                </div>
                                            </a>
                                        ) : loadVidIframe[i] ? (
                                            <div style={{ width: '100%', height: '100%', position: 'relative', overflow: 'hidden' }}>
                                                <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 'calc(50% - 45px)', zIndex: 10 }}></div>
                                                <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 'calc(50% - 45px)', zIndex: 10 }}></div>
                                                <div style={{ position: 'absolute', top: 'calc(50% - 45px)', left: 0, width: 'calc(50% - 45px)', height: 90, zIndex: 10 }}></div>
                                                <div style={{ position: 'absolute', top: 'calc(50% - 45px)', right: 0, width: 'calc(50% - 45px)', height: 90, zIndex: 10 }}></div>
                                                <iframe
                                                    loading="lazy"
                                                    src={igEmbedUrl}
                                                    width="100%"
                                                    height="100%"
                                                    frameBorder="0"
                                                    scrolling="no"
                                                    allowTransparency="true"
                                                    allowFullScreen
                                                    style={{ objectFit: 'cover' }}
                                                />
                                            </div>
                                        ) : (
                                            <div
                                                onClick={(e) => { e.preventDefault(); setLoadVidIframe(prev => ({ ...prev, [i]: true })); }}
                                                style={{ width: '100%', height: '100%', position: 'relative', cursor: 'pointer', background: 'linear-gradient(45deg, #f09433 0%, #e6683c 25%, #dc2743 50%, #cc2366 75%, #bc1888 100%)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: '#fff', textDecoration: 'none' }}
                                            >
                                                <div style={{ width: 52, height: 52, borderRadius: '50%', background: 'rgba(255,255,255,0.2)', backdropFilter: 'blur(5px)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem', marginBottom: 10, boxShadow: '0 4px 16px rgba(0,0,0,.4)' }}>▶</div>
                                                <span style={{ fontWeight: 800, fontSize: '.78rem' }}>Tonton Reels</span>
                                            </div>
                                        )
                                    ) : isYt ? (
                                        loadVidIframe[i] ? (
                                            <div style={{ width: '100%', height: '100%', position: 'relative' }}>
                                                <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 'calc(50% - 45px)', zIndex: 10 }}></div>
                                                <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 'calc(50% - 45px)', zIndex: 10 }}></div>
                                                <div style={{ position: 'absolute', top: 'calc(50% - 45px)', left: 0, width: 'calc(50% - 45px)', height: 90, zIndex: 10 }}></div>
                                                <div style={{ position: 'absolute', top: 'calc(50% - 45px)', right: 0, width: 'calc(50% - 45px)', height: 90, zIndex: 10 }}></div>
                                                <iframe loading="lazy" src={ytEmbedUrl} width="100%" height="100%" frameBorder="0" allowFullScreen style={{ objectFit: 'cover' }}></iframe>
                                            </div>
                                        ) : (
                                            <div
                                                onClick={(e) => { e.preventDefault(); setLoadVidIframe(prev => ({ ...prev, [i]: true })); }}
                                                style={{ width: '100%', height: '100%', position: 'relative', cursor: 'pointer', background: '#000', overflow: 'hidden' }}
                                            >
                                                <img
                                                    src={`https://i.ytimg.com/vi/${videoId}/maxresdefault.jpg`}
                                                    onError={(e) => { e.target.onerror = null; e.target.src = `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`; }}
                                                    style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: 0.85 }}
                                                    loading="lazy"
                                                    decoding="async"
                                                    alt={v.label || "Video Preview"}
                                                />
                                                <div style={{
                                                    position: 'absolute', inset: 0,
                                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                }}>
                                                    <div style={{
                                                        width: 68, height: 48, borderRadius: 12,
                                                        background: 'rgba(255, 0, 0, 0.9)',
                                                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                        fontSize: '1.2rem', boxShadow: '0 4px 16px rgba(0,0,0,.5)',
                                                        color: '#fff'
                                                    }}>▶</div>
                                                </div>
                                            </div>
                                        )
                                    ) : (
                                        <video src={actualSrc} controls playsInline style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                    )
                                ) : (
                                    <div className="video-placeholder">
                                        <div className="video-emoji">{v.placeholder}</div>
                                        <div className="video-play-btn" style={{ pointerEvents: 'none' }}>▶</div>
                                        <div className="video-views">👁 {v.views} views</div>
                                        <div className="video-card-label" style={{ pointerEvents: 'none' }}>{v.label}</div>
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            </div>

            <h3 className="section-title" style={{ fontSize: '1.5rem', marginTop: '64px', marginBottom: '8px' }}>Bukan Cuma Teori, Ini Bukti<br />Nyata dari Akun Kami!</h3>
            <p className="section-sub">Dengan strategi yang sama, akun ini berhasil menembus <strong style={{ color: 'var(--clay-orange)' }}>230.000 Followers</strong> dalam waktu <strong>kurang dari 1 bulan</strong>.</p>
            <div
                className="member-results-grid-wrap"
                ref={memberScrollRef}
                onMouseEnter={() => setIsMemberHovered(true)}
                onMouseLeave={() => setIsMemberHovered(false)}
                onTouchStart={() => setIsMemberHovered(true)}
                onTouchEnd={() => setIsMemberHovered(false)}
            >
                <div className="member-results-grid">
                    <div className="member-result-card">
                        <Image loading="lazy" src="/member1.jpg" alt="Bukti View Member 1" width={800} height={1422} className="member-img" />
                    </div>
                    <div className="member-result-card">
                        <Image loading="lazy" src="/member2.jpg" alt="Bukti View Member 2" width={800} height={1422} className="member-img" />
                    </div>
                    <div className="member-result-card">
                        <Image loading="lazy" src="/member3.jpg" alt="Bukti View Member 3" width={800} height={1422} className="member-img" />
                    </div>
                </div>
            </div>
        </>
    );
}
