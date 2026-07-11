'use client';
import { useEffect, useState } from 'react';

function useCountUp(target, duration = 1800, started = false) {
    const [count, setCount] = useState(0);
    useEffect(() => {
        if (!started) return;
        let start = null;
        const step = (ts) => {
            if (!start) start = ts;
            const progress = Math.min((ts - start) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            setCount(Math.floor(eased * target));
            if (progress < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
    }, [target, duration, started]);
    return count;
}

/**
 * Kartu statistik tunggal dengan animasi count-up.
 */
export default function StatCard({ num, suffix = '', prefix = '', label, isFloat, started }) {
    const count = useCountUp(isFloat ? Math.floor(num * 10) : num, 1800, started);
    const display = isFloat
        ? `${prefix}${(count / 10).toFixed(1)}${suffix}`
        : `${prefix}${count.toLocaleString()}${suffix}`;

    return (
        <div className="stat-card">
            <div className="stat-num">{started ? display : `${prefix}0${suffix}`}</div>
            <div className="stat-label">{label}</div>
        </div>
    );
}
