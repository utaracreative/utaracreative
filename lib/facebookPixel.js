export async function firePurchaseEvent({ order, pixelId, accessToken, testEventCode }) {
    if (!pixelId || !accessToken) {
        console.warn('[Pixel] Not configured, skipping.');
        return;
    }

    const crypto = await import('crypto');
    const hashedEmail = crypto.createHash('sha256').update(order.email.toLowerCase().trim()).digest('hex');
    const hashedPhone = order.phone
        ? crypto.createHash('sha256').update(order.phone.replace(/\D/g, '')).digest('hex')
        : undefined;

    const eventData = {
        data: [
            {
                event_name: 'Purchase',
                event_time: Math.floor(Date.now() / 1000),
                event_id: order._id.toString(),
                action_source: 'website',
                user_data: {
                    em: [hashedEmail],
                    ...(hashedPhone && { ph: [hashedPhone] }),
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
        console.log('[Pixel] Event sent:', json);
        return json;
    } catch (err) {
        console.error('[Pixel] Failed:', err.message);
    }
}
