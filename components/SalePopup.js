'use client';
import { useEffect, useState, useRef } from 'react';

const SALE_POPUPS = [
    { name: 'Rizky D.', city: 'Surabaya', time: '2 menit lalu' },
    { name: 'Siti F.', city: 'Jakarta', time: '5 menit lalu' },
    { name: 'Andi P.', city: 'Bandung', time: '8 menit lalu' },
    { name: 'Maya K.', city: 'Yogyakarta', time: '12 menit lalu' },
    { name: 'Budi S.', city: 'Medan', time: '18 menit lalu' },
    { name: 'Lina R.', city: 'Makassar', time: '23 menit lalu' },
    { name: 'Dani W.', city: 'Palembang', time: '31 menit lalu' },
    { name: 'Rini P.', city: 'Semarang', time: '45 menit lalu' },
];

/**
 * Komponen popup notifikasi penjualan — terisolasi agar re-render
 * saat popup muncul/hilang tidak menyebabkan re-render ke parent.
 */
export default function SalePopup({ initialPopups = [] }) {
    const [popup, setPopup] = useState(null);
    const [popupHiding, setPopupHiding] = useState(false);
    const indexRef = useRef(0);

    useEffect(() => {
        const activePopups = initialPopups.length > 0 ? initialPopups : SALE_POPUPS;

        const show = () => {
            const p = activePopups[indexRef.current % activePopups.length];
            let displayTime = p.time;
            if (p.timestamp) {
                const diffMins = Math.floor((Date.now() - new Date(p.timestamp).getTime()) / 60000);
                if (diffMins < 1) displayTime = 'baru saja';
                else if (diffMins < 60) displayTime = `${diffMins} menit lalu`;
                else if (diffMins < 1440) displayTime = `${Math.floor(diffMins / 60)} jam lalu`;
                else displayTime = `${Math.floor(diffMins / 1440)} hari lalu`;
            }
            setPopupHiding(false);
            setPopup({ ...p, time: displayTime });
            indexRef.current++;
            setTimeout(() => {
                setPopupHiding(true);
                setTimeout(() => setPopup(null), 450);
            }, 4500);
        };

        const t = setTimeout(show, 3000);
        const interval = setInterval(show, 12000);
        return () => { clearTimeout(t); clearInterval(interval); };
    }, [initialPopups]);

    if (!popup) return null;
    return (
        <div className={`sale-popup${popupHiding ? ' hiding' : ''}`}>
            <div className="sale-popup-icon">🎉</div>
            <div className="sale-popup-text">
                <strong>{popup.name} dari {popup.city}</strong>
                <small>baru saja daftar · {popup.time}</small>
            </div>
        </div>
    );
}
