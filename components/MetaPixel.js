'use client';
import { usePathname, useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useRef } from 'react';

/**
 * MetaPixel — hanya handle SPA navigation tracking.
 * PageView pertama sudah di-fire via inline <script> di layout.js
 * agar fire secepat HTML diparse browser (untuk meningkatkan LP View rate).
 */
function MetaPixelContent({ pixelId }) {
    const pathname = usePathname();
    const searchParams = useSearchParams();
    const isFirstMount = useRef(true);
    const isAdmin = pathname.startsWith('/admin');

    useEffect(() => {
        // Skip mount awal — sudah di-handle oleh inline script di <head>
        if (isFirstMount.current) {
            isFirstMount.current = false;
            // Tetap track AddToCart kalau user langsung buka halaman /checkout
            if (!isAdmin && pixelId && typeof window.fbq === 'function' && pathname === '/checkout') {
                window.fbq('track', 'AddToCart');
            }
            return;
        }

        // Hanya fire saat terjadi navigasi SPA (route change)
        if (isAdmin || !pixelId) return;
        if (typeof window.fbq === 'function') {
            window.fbq('track', 'PageView');
            if (pathname === '/checkout') {
                window.fbq('track', 'AddToCart');
            }
        }
    }, [pathname, searchParams, pixelId, isAdmin]);

    // Tidak perlu render <Script> — sudah inline di layout.js
    return null;
}

export default function MetaPixel({ pixelId }) {
    return (
        <Suspense fallback={null}>
            <MetaPixelContent pixelId={pixelId} />
        </Suspense>
    );
}
