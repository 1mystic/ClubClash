import admin from 'firebase-admin';
export function getAdminApp() {
    if (admin.apps.length)
        return admin.app();
    return admin.initializeApp();
}
export function getDb() {
    return admin.firestore(getAdminApp());
}
export function getAuth() {
    return admin.auth(getAdminApp());
}
