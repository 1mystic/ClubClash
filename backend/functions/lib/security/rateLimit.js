import { FieldValue } from 'firebase-admin/firestore';
import { getDb } from '../firebase/admin.js';
/**
 * Firestore-transaction rate limiter (simple fixed window).
 * Stores one doc per key in `rateLimits/{key}`.
 */
export async function enforceRateLimit({ key, limit, windowMs }) {
    const db = getDb();
    const ref = db.doc(`rateLimits/${key}`);
    const now = Date.now();
    await db.runTransaction(async (tx) => {
        const snap = await tx.get(ref);
        const data = snap.exists ? snap.data() : null;
        const windowStartMs = typeof data?.windowStartMs === 'number' ? data.windowStartMs : 0;
        const count = typeof data?.count === 'number' ? data.count : 0;
        const withinWindow = windowStartMs > 0 && now - windowStartMs < windowMs;
        const nextCount = withinWindow ? count + 1 : 1;
        const nextWindowStart = withinWindow ? windowStartMs : now;
        if (withinWindow && nextCount > limit) {
            const retryAfterMs = windowMs - (now - windowStartMs);
            const err = new Error('RATE_LIMITED');
            err.retryAfterMs = retryAfterMs;
            throw err;
        }
        tx.set(ref, {
            windowStartMs: nextWindowStart,
            count: nextCount,
            updatedAt: FieldValue.serverTimestamp(),
        }, { merge: true });
    });
}
