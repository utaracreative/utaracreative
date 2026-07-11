'use client';
import { useEffect, useRef } from 'react';

/**
 * Wrapper client component yang menambahkan animasi "reveal" saat elemen
 * masuk ke viewport menggunakan IntersectionObserver.
 * Digunakan oleh server component untuk membungkus section-section statis.
 */
export default function ScrollReveal({ children, className = '', style, id }) {
    const ref = useRef(null);

    useEffect(() => {
        const el = ref.current;
        if (!el) return;
        const obs = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    el.classList.add('visible');
                    obs.disconnect();
                }
            },
            { threshold: 0.08 }
        );
        obs.observe(el);
        return () => obs.disconnect();
    }, []);

    return (
        <section ref={ref} className={`reveal ${className}`} style={style} id={id}>
            {children}
        </section>
    );
}
