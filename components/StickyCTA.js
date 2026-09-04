'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';

export default function StickyCTA({ pricing }) {
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        const handleScroll = () => {
            // Tampilkan sticky bar setelah user scroll lebih dari 450px
            if (window.scrollY > 450) {
                setVisible(true);
            } else {
                setVisible(false);
            }
        };

        window.addEventListener('scroll', handleScroll, { passive: true });
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const fmtRp = n => 'Rp ' + Number(n).toLocaleString('id-ID');

    if (!visible) return null;

    return (
        <div className="sticky-cta-bar">
            <div className="sticky-cta-inner">
                <div className="sticky-cta-info">
                    <div className="sticky-cta-badge">🔥 Promo Terbatas</div>
                    <div className="sticky-cta-price-wrap">
                        <span className="sticky-cta-price">{fmtRp(pricing.hargaPromo)}</span>
                        <span className="sticky-cta-old">{fmtRp(pricing.hargaAsli)}</span>
                    </div>
                </div>
                <Link
                    href="/checkout"
                    prefetch={false}
                    className="sticky-cta-btn btn-pulse"
                >
                    <span>⚡ Amankan Slot Sekarang</span>
                </Link>
            </div>
        </div>
    );
}
