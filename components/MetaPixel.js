'use client';
import { usePathname, useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useState } from 'react';
import Script from 'next/script';

function MetaPixelContent() {
    const pathname = usePathname();
    const searchParams = useSearchParams();
    const [pixelId, setPixelId] = useState('');

    // Don't load pixel on admin pages at all
    const isAdmin = pathname.startsWith('/admin');

    useEffect(() => {
        if (isAdmin) return;
        fetch('/api/public-settings')
            .then(res => res.json())
            .then(data => {
                if (data.settings?.pixelId) {
                    setPixelId(data.settings.pixelId);
                }
            })
            .catch(() => { });
    }, [isAdmin]);

    useEffect(() => {
        if (isAdmin || !pixelId) return;

        setTimeout(() => {
            if (typeof window.fbq === 'function') {
                window.fbq('track', 'PageView');

                if (pathname === '/checkout') {
                    window.fbq('track', 'AddToCart');
                }
            }
        }, 500);

    }, [pathname, searchParams, pixelId, isAdmin]);

    // Don't render the script on admin pages
    if (isAdmin || !pixelId) return null;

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
