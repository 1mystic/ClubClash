import { FieldValue } from 'firebase-admin/firestore';
import { getDb } from '../firebase/admin.js';

export type RateLimitConfig = {
  key: string; // e.g. `${uid}:createEvent`
  limit: number; // max allowed in window
  windowMs: number; // window length
};

/**
 * Firestore-transaction rate limiter (simple fixed window).
 * Stores one doc per key in `rateLimits/{key}`.
 */
export async function enforceRateLimit({ key, limit, windowMs }: RateLimitConfig) {
  const db = getDb();
  const ref = db.doc(`rateLimits/${key}`);
  const now = Date.now();

  await db.runTransaction(async (tx) => {
    const snap = await tx.get(ref);
    const data = snap.exists ? (snap.data() as any) : null;

    const windowStartMs: number = typeof data?.windowStartMs === 'number' ? data.windowStartMs : 0;
    const count: number = typeof data?.count === 'number' ? data.count : 0;

    const withinWindow = windowStartMs > 0 && now - windowStartMs < windowMs;
    const nextCount = withinWindow ? count + 1 : 1;
    const nextWindowStart = withinWindow ? windowStartMs : now;

    if (withinWindow && nextCount > limit) {
      const retryAfterMs = windowMs - (now - windowStartMs);
      const err = new Error('RATE_LIMITED');
      (err as any).retryAfterMs = retryAfterMs;
      throw err;
    }

    tx.set(
      ref,
      {
        windowStartMs: nextWindowStart,
        count: nextCount,
        updatedAt: FieldValue.serverTimestamp(),
      },
      { merge: true },
    );
  });
}

