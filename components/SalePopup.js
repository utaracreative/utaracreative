'use client';
import { useEffect, useState, useRef } from 'react';

const ACTIONS = [
    '🔥 Baru saja mengamankan slot Batch 6',
    '✅ Pembayaran Terverifikasi · Batch 6',
    '⚡ Bergabung ke Grup VIP Member',
    '🚀 Siap praktek bikin video AI viral',
    '🎓 Akses Modul & Bonus Aktif',
];

const DEFAULT_POPUPS = [
    { name: 'Rizky D.', city: 'Surabaya' },
    { name: 'Siti F.', city: 'Jakarta' },
    { name: 'Andi P.', city: 'Bandung' },
    { name: 'Maya K.', city: 'Yogyakarta' },
    { name: 'Budi S.', city: 'Medan' },
    { name: 'Lina R.', city: 'Makassar' },
    { name: 'Dani W.', city: 'Palembang' },
    { name: 'Rini P.', city: 'Semarang' },
    { name: 'Fajar H.', city: 'Bali' },
    { name: 'Dewi A.', city: 'Bekasi' },
];

/**
 * Komponen popup notifikasi penjualan — terisolasi agar re-render
 * saat popup muncul/hilang tidak menyebabkan re-render ke parent.
 * Tanpa timestamp lama agar selalu fresh dan memicu aksi konversi.
 */
export default function SalePopup({ initialPopups = [] }) {
    const [popup, setPopup] = useState(null);
    const [popupHiding, setPopupHiding] = useState(false);
    const indexRef = useRef(0);

    useEffect(() => {
        const activePopups = initialPopups.length > 0 ? initialPopups : DEFAULT_POPUPS;

        const show = () => {
            const currentIndex = indexRef.current;
            const p = activePopups[currentIndex % activePopups.length];
            const actionText = ACTIONS[currentIndex % ACTIONS.length];

            setPopupHiding(false);
            setPopup({
                name: p.name,
                city: p.city || 'Indonesia',
                action: actionText,
            });
            indexRef.current++;

            setTimeout(() => {
                setPopupHiding(true);
                setTimeout(() => setPopup(null), 450);
            }, 4500);
        };

        const t = setTimeout(show, 2500);
        const interval = setInterval(show, 10000);
        return () => { clearTimeout(t); clearInterval(interval); };
    }, [initialPopups]);

    if (!popup) return null;
    return (
        <div className={`sale-popup${popupHiding ? ' hiding' : ''}`}>
            <div className="sale-popup-icon-wrap">
                <span className="sale-popup-pulse" />
                <span className="sale-popup-icon">⚡</span>
            </div>
            <div className="sale-popup-text">
                <div className="sale-popup-user">
                    <strong>{popup.name}</strong>
                    <span className="sale-popup-city">({popup.city})</span>
                </div>
                <div className="sale-popup-action">{popup.action}</div>
            </div>
        </div>
    );
}

