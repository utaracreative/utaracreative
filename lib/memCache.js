/**
 * Simple in-memory cache yang bekerja andal di VPS/Docker standalone.
 * Lebih reliable dari unstable_cache di standalone build karena
 * tidak bergantung pada filesystem Next.js cache.
 *
 * Usage:
 *   import { memCache } from '@/lib/memCache';
 *   const data = await memCache('key', () => fetchFromDB(), 300); // TTL 5 menit
 */

const store = new Map();

/**
 * @param {string} key   - Cache key unik
 * @param {Function} fn  - Async function untuk fetch data jika cache miss
 * @param {number} ttlSec - Time-to-live dalam detik (default: 60)
 */
export async function memCache(key, fn, ttlSec = 60) {
    const now = Date.now();
    const cached = store.get(key);

    if (cached && now < cached.expiresAt) {
        return cached.value;
    }

    const value = await fn();
    store.set(key, { value, expiresAt: now + ttlSec * 1000 });
    return value;
}

/**
 * Hapus cache key tertentu (pakai ini saat admin update settings).
 */
export function invalidateCache(key) {
    store.delete(key);
}

/**
 * Hapus semua keys yang diawali prefix tertentu.
 */
export function invalidateCacheByPrefix(prefix) {
    for (const key of store.keys()) {
        if (key.startsWith(prefix)) store.delete(key);
    }
}
