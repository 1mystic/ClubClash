import { FieldPath } from 'firebase-admin/firestore';
import { getDb } from '../firebase/admin.js';
export async function requireUserProfile(uid) {
    const db = getDb();
    const snap = await db.doc(`users/${uid}`).get();
    if (!snap.exists)
        throw new Error('USER_PROFILE_MISSING');
    const data = snap.data();
    if (!data.tenantId)
        throw new Error('USER_TENANT_MISSING');
    if (!data.role)
        throw new Error('USER_ROLE_MISSING');
    return data;
}
export async function requireTenantMember(uid, tenantId) {
    const user = await requireUserProfile(uid);
    if (user.tenantId !== tenantId)
        throw new Error('TENANT_MISMATCH');
    return user;
}
export async function requireTenantAdmin(uid, tenantId) {
    const user = await requireTenantMember(uid, tenantId);
    if (user.role !== 'admin' && user.role !== 'owner')
        throw new Error('FORBIDDEN');
    return user;
}
export function validateNoTenantIdMutation(before, after) {
    if (before.tenantId !== after.tenantId)
        throw new Error('TENANT_ID_IMMUTABLE');
}
export async function requireDocTenantMatch(path, tenantId) {
    const db = getDb();
    const snap = await db.doc(path).get();
    if (!snap.exists)
        throw new Error('NOT_FOUND');
    const data = snap.data();
    if (!data.tenantId)
        throw new Error('DOC_TENANT_MISSING');
    if (data.tenantId !== tenantId)
        throw new Error('TENANT_MISMATCH');
    return { id: snap.id, ...snap.data() };
}
export async function requireClubInTenant(clubId, tenantId) {
    return requireDocTenantMatch(`clubs/${clubId}`, tenantId);
}
export async function listByTenant(collection, tenantId) {
    const db = getDb();
    const qs = await db
        .collection(collection)
        .where(new FieldPath('tenantId'), '==', tenantId)
        .get();
    return qs.docs.map((d) => ({ id: d.id, ...d.data() }));
}
export async function requireFeatureEnabled(tenantId, feature) {
    const db = getDb();
    const snap = await db.doc(`tenants/${tenantId}`).get();
    if (!snap.exists)
        throw new Error('TENANT_NOT_FOUND');
    const enabled = snap.data()?.features?.[feature] === true;
    if (!enabled)
        throw new Error('FEATURE_DISABLED');
}
