'use client';
import { usePathname, useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useState } from 'react';
import Script from 'next/script';

function MetaPixelContent() {
    const pathname = usePathname();
    const searchParams = useSearchParams();
    const [pixelId, setPixelId] = useState('');

    useEffect(() => {
        // Fetch Pixel ID from settings
        fetch('/api/settings')
            .then(res => res.json())
            .then(data => {
                if (data.settings?.pixelId) {
                    setPixelId(data.settings.pixelId);
                }
            })
            .catch(() => { });
    }, []);

    useEffect(() => {
        if (!pixelId) return;

        // Determine which event to fire based on URL
        // Prevent firing in admin panel
        if (pathname.startsWith('/admin')) {
            return;
        }

        // Must run after fbq is defined
        setTimeout(() => {
            if (typeof window.fbq === 'function') {
                if (pathname === '/') {
                    window.fbq('track', 'PageView');
                } else if (pathname === '/checkout') {
                    window.fbq('track', 'AddToCart');
                }
                // 'InitiateCheckout' will be handled on button click
                // 'Purchase' will be handled server-side when approved
            }
        }, 500); // Slight delay to ensure script has fully loaded

    }, [pathname, searchParams, pixelId]);

    if (!pixelId) return null;

    return (
        <Script id="meta-pixel" strategy="afterInteractive">
            {`
                !function(f,b,e,v,n,t,s)
                {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
                n.callMethod.apply(n,arguments):n.queue.push(arguments)};
                if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
                n.queue=[];t=b.createElement(e);t.async=!0;
                t.src=v;s=b.getElementsByTagName(e)[0];
                s.parentNode.insertBefore(t,s)}(window, document,'script',
                'https://connect.facebook.net/en_US/fbevents.js');
                fbq('init', '${pixelId}');
            `}
        </Script>
    );
}

export default function MetaPixel() {
    return (
        <Suspense fallback={null}>
            <MetaPixelContent />
        </Suspense>
    );
}
