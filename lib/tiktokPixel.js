/**
 * TikTok Events API (server-side) - fires Purchase event on order approval.
 * Docs: https://business-api.tiktok.com/portal/docs?id=1741601162187777
 */
export async function fireTikTokPurchaseEvent({ order, pixelId, accessToken, testEventCode }) {
    if (!pixelId || !accessToken) {
        console.warn('[TikTok Pixel] Not configured (missing pixelId or accessToken), skipping.');
        return { success: false, reason: 'not_configured' };
    }

    const crypto = await import('crypto');

    const hash = (str) => {
        if (!str) return undefined;
        return crypto.createHash('sha256').update(str.toLowerCase().trim()).digest('hex');
    };

    // Normalize phone → +62 format
    let normPhone = '';
    if (order.phone) {
        let p = order.phone.replace(/\D/g, '');
        if (p.startsWith('0')) p = '62' + p.substring(1);
        else if (p.startsWith('8')) p = '62' + p;
        normPhone = p;
    }

    // Selalu pakai waktu sekarang — TikTok tolak event_time > 7 hari yang lalu
    const eventTime = Math.floor(Date.now() / 1000);

    const payload = {
        event_source: 'web',
        event_source_id: pixelId,
        data: [
            {
                event: 'CompletePayment',   // TikTok equivalent of Purchase
                event_time: eventTime,
                event_id: order._id.toString(),
                user: {
                    email: order.email ? [hash(order.email)] : undefined,
                    phone_number: normPhone ? [hash(normPhone)] : undefined,
                    external_id: hash(order._id.toString()),
                    ...(order.clientIp && { ip: order.clientIp }),
                    ...(order.userAgent && { user_agent: order.userAgent }),
                    ...(order.ttclid && { ttclid: order.ttclid }),
                },
                properties: {
                    currency: 'IDR',
                    value: order.totalAmount,
                    content_name: order.productName || 'Kelas AI Konten Viral',
                    content_type: 'product',
                    content_id: order._id.toString(),
                    order_id: order._id.toString(),
                    quantity: 1,
                },
                page: {
                    url: process.env.NEXT_PUBLIC_SITE_URL || 'https://utaracreative.com',
                },
                ...(testEventCode && { test_event_code: testEventCode }),
            },
        ],
    };

    console.log('[TikTok Pixel] Sending payload:', JSON.stringify(payload, null, 2));
    try {
        const res = await fetch(
            `https://business-api.tiktok.com/open_api/v1.3/event/track/`,
            {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Access-Token': accessToken,
                },
                body: JSON.stringify(payload),
            }
        );
        const json = await res.json();
        if (json.code !== 0) {
            console.error('[TikTok Pixel] API error:', json.message, json);
            return { success: false, error: json.message };
        }
        console.log('[TikTok Pixel] CompletePayment event sent successfully:', json);
        return { success: true, response: json };
    } catch (err) {
        console.error('[TikTok Pixel] Failed to send event:', err.message);
        return { success: false, error: err.message };
    }
}
