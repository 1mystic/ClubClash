import { onCall, HttpsError } from 'firebase-functions/v2/https';
import { FieldValue } from 'firebase-admin/firestore';
import { getDb } from './firebase/admin.js';
import {
  requireClubInTenant,
  requireFeatureEnabled,
  requireTenantAdmin,
  requireTenantMember,
} from './tenancy/assertions.js';
import { enforceRateLimit } from './security/rateLimit.js';
import { requireInt, requireString } from './security/validate.js';

type CreateEventInput = {
  tenantId: string;
  clubId: string;
  title: string;
  points?: number;
  description?: string;
};

type CreateClubInput = {
  tenantId: string;
  name: string;
  description?: string;
};

type UpdateClubInput = {
  tenantId: string;
  clubId: string;
  name: string;
  description?: string;
};

type SetTenantFeaturesInput = {
  tenantId: string;
  features: {
    leaderboard?: boolean;
    events?: boolean;
    certificates?: boolean;
  };
};

type SetTenantLogoUrlInput = {
  tenantId: string;
  logoUrl: string;
};

type BootstrapTenantInput = {
  tenantId: string;
  name: string;
  subdomain?: string;
};

function requireAuth(request: any) {
  if (!request.auth?.uid) throw new HttpsError('unauthenticated', 'Sign-in required.');
  return request.auth.uid as string;
}

function requireAppCheck(request: any) {
  // Enforce App Check to reduce bot/spam abuse.
  // For local dev you can disable App Check or set ALLOW_UNVERIFIED_APPCHECK=true.
  const allow = process.env.ALLOW_UNVERIFIED_APPCHECK === 'true';
  if (allow) return;
  if (!request.app) throw new HttpsError('failed-precondition', 'App Check required.');
}

async function enforceUserRate(uid: string, action: string, limit: number, windowMs: number) {
  try {
    await enforceRateLimit({ key: `${uid}:${action}`, limit, windowMs });
  } catch (e: any) {
    if (e?.message === 'RATE_LIMITED') {
      throw new HttpsError('resource-exhausted', 'Too many requests. Try again later.', {
        retryAfterMs: e.retryAfterMs ?? null,
      });
    }
    throw e;
  }
}

export const createClub = onCall({ region: 'us-central1' }, async (request) => {
  requireAppCheck(request);
  const uid = requireAuth(request);
  await enforceUserRate(uid, 'createClub', 20, 5 * 60 * 1000);

  const data = (request.data ?? {}) as Partial<CreateClubInput>;
  const tenantId = requireString(data.tenantId, 'tenantId', 2);
  const name = requireString(data.name, 'name', 2);
  const description = data.description == null ? undefined : requireString(data.description, 'description', 0);

  await requireTenantMember(uid, tenantId);
  await requireTenantAdmin(uid, tenantId);

  const db = getDb();
  const ref = db.collection('clubs').doc();
  await ref.set({
    tenantId,
    name,
    description: description ?? null,
    createdAt: FieldValue.serverTimestamp(),
    updatedAt: FieldValue.serverTimestamp(),
  });

  return { id: ref.id };
});

export const updateClub = onCall({ region: 'us-central1' }, async (request) => {
  requireAppCheck(request);
  const uid = requireAuth(request);
  await enforceUserRate(uid, 'updateClub', 60, 5 * 60 * 1000);

  const data = (request.data ?? {}) as Partial<UpdateClubInput>;
  const tenantId = requireString(data.tenantId, 'tenantId', 2);
  const clubId = requireString(data.clubId, 'clubId', 1);
  const name = requireString(data.name, 'name', 2);
  const description = data.description == null ? undefined : requireString(data.description, 'description', 0);

  await requireTenantMember(uid, tenantId);
  await requireTenantAdmin(uid, tenantId);
  await requireClubInTenant(clubId, tenantId);

  await getDb().doc(`clubs/${clubId}`).update({
    name,
    description: description ?? null,
    updatedAt: FieldValue.serverTimestamp(),
  });

  return { ok: true };
});

export const setTenantFeatures = onCall({ region: 'us-central1' }, async (request) => {
  requireAppCheck(request);
  const uid = requireAuth(request);
  await enforceUserRate(uid, 'setTenantFeatures', 30, 5 * 60 * 1000);

  const data = (request.data ?? {}) as Partial<SetTenantFeaturesInput>;
  const tenantId = requireString(data.tenantId, 'tenantId', 2);
  const features = data.features ?? {};

  await requireTenantMember(uid, tenantId);
  await requireTenantAdmin(uid, tenantId);

  const next = {
    leaderboard: features.leaderboard === true,
    events: features.events === true,
    certificates: features.certificates === true,
  };

  await getDb().doc(`tenants/${tenantId}`).update({
    features: next,
    updatedAt: FieldValue.serverTimestamp(),
  });

  return { ok: true, features: next };
});

export const setTenantLogoUrl = onCall({ region: 'us-central1' }, async (request) => {
  requireAppCheck(request);
  const uid = requireAuth(request);
  await enforceUserRate(uid, 'setTenantLogoUrl', 20, 10 * 60 * 1000);

  const data = (request.data ?? {}) as Partial<SetTenantLogoUrlInput>;
  const tenantId = requireString(data.tenantId, 'tenantId', 2);
  const logoUrl = requireString(data.logoUrl, 'logoUrl', 5);

  await requireTenantMember(uid, tenantId);
  await requireTenantAdmin(uid, tenantId);

  await getDb().doc(`tenants/${tenantId}`).update({
    logoUrl,
    updatedAt: FieldValue.serverTimestamp(),
  });

  return { ok: true };
});

export const createEvent = onCall({ region: 'us-central1' }, async (request) => {
  requireAppCheck(request);
  const uid = requireAuth(request);

  // Abuse control: per-user per-tenant action limit.
  // Example: 10 createEvent calls / 5 minutes.
  await enforceUserRate(uid, 'createEvent', 10, 5 * 60 * 1000);

  const data = (request.data ?? {}) as Partial<CreateEventInput>;
  const tenantId = requireString(data.tenantId, 'tenantId', 2);
  const clubId = requireString(data.clubId, 'clubId', 1);
  const title = requireString(data.title, 'title', 2);
  const points = data.points == null ? 0 : requireInt(data.points, 'points', 0, 100000);
  const description = data.description == null ? undefined : requireString(data.description, 'description', 0);

  // Tenant and role validation.
  // We validate membership + admin role using server-side user profiles.
  await requireTenantMember(uid, tenantId);
  await requireTenantAdmin(uid, tenantId);

  // Feature enforcement.
  await requireFeatureEnabled(tenantId, 'events');

  // Cross-resource validation (club must belong to tenant).
  await requireClubInTenant(clubId, tenantId);

  const db = getDb();
  const ref = db.collection('events').doc();

  await ref.set({
    tenantId,
    clubId,
    title,
    description: description ?? null,
    points,
    createdAt: FieldValue.serverTimestamp(),
    updatedAt: FieldValue.serverTimestamp(),
  });

  return { id: ref.id };
});

export const bootstrapTenant = onCall({ region: 'us-central1' }, async (request) => {
  requireAppCheck(request);
  const uid = requireAuth(request);
  await enforceUserRate(uid, 'bootstrapTenant', 5, 60 * 60 * 1000);

  const data = (request.data ?? {}) as Partial<BootstrapTenantInput>;
  const tenantId = requireString(data.tenantId, 'tenantId', 2).toLowerCase();
  const name = requireString(data.name, 'name', 2);
  const subdomain = (data.subdomain ? requireString(data.subdomain, 'subdomain', 2) : tenantId).toLowerCase();

  const db = getDb();
  const tenantRef = db.doc(`tenants/${tenantId}`);
  const userRef = db.doc(`users/${uid}`);

  await db.runTransaction(async (tx) => {
    const [tenantSnap, userSnap] = await Promise.all([tx.get(tenantRef), tx.get(userRef)]);

    if (tenantSnap.exists) throw new HttpsError('already-exists', 'Tenant already exists.');

    if (userSnap.exists) {
      const user = userSnap.data() as any;
      if (user.tenantId && user.tenantId !== tenantId) {
        throw new HttpsError('failed-precondition', 'User already belongs to another tenant.');
      }
    }

    tx.set(tenantRef, {
      id: tenantId,
      name,
      subdomain,
      logoUrl: null,
      theme: {
        primaryColor: '#0f172a',
        secondaryColor: '#f59e0b',
      },
      features: {
        leaderboard: true,
        events: true,
        certificates: false,
      },
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    });

    tx.set(
      userRef,
      {
        tenantId,
        role: 'admin',
        updatedAt: FieldValue.serverTimestamp(),
      },
      { merge: true },
    );
  });

  return { ok: true, tenantId };
});

