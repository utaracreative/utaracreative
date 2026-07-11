'use client';
import { useEffect, useState } from 'react';

/**
 * Komponen countdown timer yang terisolasi — hanya komponen ini yang
 * re-render setiap detik, tanpa menyebabkan re-render ke parent.
 */
export default function CountdownTimer() {
    const [countdown, setCountdown] = useState({ h: 0, m: 0, s: 0 });
    const fmt = n => String(n).padStart(2, '0');

    useEffect(() => {
        const KEY = 'uc_deadline';
        const DURATION = 48 * 60 * 60 * 1000;
        let deadline = parseInt(localStorage.getItem(KEY) || '0', 10);
        if (!deadline || deadline < Date.now()) {
            deadline = Date.now() + DURATION;
            localStorage.setItem(KEY, String(deadline));
        }
        const tick = () => {
            const diff = Math.max(0, deadline - Date.now());
            setCountdown({
                h: Math.floor(diff / 3600000),
                m: Math.floor((diff % 3600000) / 60000),
                s: Math.floor((diff % 60000) / 1000),
            });
        };
        tick();
        const id = setInterval(tick, 1000);
        return () => clearInterval(id);
    }, []);

    return (
        <div className="countdown-wrap" style={{ marginBottom: 28 }}>
            <div className="countdown-label">Harga early bird berakhir dalam:</div>
            <div className="countdown-timer">
                {[['Jam', countdown.h], ['Menit', countdown.m], ['Detik', countdown.s]].map(([u, n]) => (
                    <div key={u} className="countdown-block">
                        <div className="num">{fmt(n)}</div>
                        <div className="unit">{u}</div>
                    </div>
                ))}
            </div>
        </div>
    );
}
