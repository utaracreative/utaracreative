export async function firePurchaseEvent({ order, pixelId, accessToken, testEventCode }) {
    if (!pixelId || !accessToken) {
        console.warn('[Pixel] Not configured (missing pixelId or accessToken), skipping.');
        return { success: false, reason: 'not_configured' };
    }

    const crypto = await import('crypto');

    // Hash function helper
    const hash = (str) => {
        if (!str) return undefined;
        return crypto.createHash('sha256').update(str).digest('hex');
    };

    // Normalize Email
    const normEmail = order.email ? order.email.toLowerCase().trim() : '';

    // Normalize Phone (Indonesia assume +62 if starts with 0 or 8)
    let normPhone = '';
    if (order.phone) {
        let p = order.phone.replace(/\D/g, ''); // keep only digits
        if (p.startsWith('0')) {
            p = '62' + p.substring(1);
        } else if (p.startsWith('8')) {
            p = '62' + p;
        }
        normPhone = p;
    }

    // Normalize Name
    let fn = '';
    let ln = '';
    if (order.name) {
        const parts = order.name.trim().toLowerCase().split(/\s+/);
        fn = parts[0] || '';
        ln = parts.length > 1 ? parts.slice(1).join('') : '';
    }

    // Hash External ID
    const extId = order._id.toString();

    // Use order creation time (actual purchase moment), not approval time
    const eventTime = order.createdAt
        ? Math.floor(new Date(order.createdAt).getTime() / 1000)
        : Math.floor(Date.now() / 1000);

    const eventData = {
        data: [
            {
                event_name: 'Purchase',
                event_time: eventTime,
                event_id: extId,
                action_source: 'website',
                event_source_url: process.env.NEXT_PUBLIC_SITE_URL || 'https://utaracreative.com',
                user_data: {
                    em: normEmail ? [hash(normEmail)] : undefined,
                    ph: normPhone ? [hash(normPhone)] : undefined,
                    fn: fn ? [hash(fn)] : undefined,
                    ln: ln ? [hash(ln)] : undefined,
                    external_id: [hash(extId)],
                    ...(order.clientIp && { client_ip_address: order.clientIp }),
                    ...(order.userAgent && { client_user_agent: order.userAgent }),
                    ...(order.fbp && { fbp: order.fbp }),
                    ...(order.fbc && { fbc: order.fbc }),
                },
                custom_data: {
                    currency: 'IDR',
                    value: order.totalAmount,
                    content_name: order.productName || 'Kelas AI Konten Viral',
                    content_type: 'product',
                },
            },
        ],
        ...(testEventCode && { test_event_code: testEventCode }),
    };

    try {
        const res = await fetch(
            `https://graph.facebook.com/v19.0/${pixelId}/events?access_token=${accessToken}`,
            {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(eventData),
            }
        );
        const json = await res.json();
        if (json.error) {
            console.error('[Pixel] API error:', json.error);
            return { success: false, error: json.error };
        }
        console.log('[Pixel] Purchase event sent successfully:', json);
        return { success: true, response: json };
    } catch (err) {
        console.error('[Pixel] Failed to send event:', err.message);
        return { success: false, error: err.message };
    }
}
