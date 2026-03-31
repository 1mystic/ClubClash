import { initializeApp, getApps } from 'firebase/app';
import { connectAuthEmulator, getAuth } from 'firebase/auth';
import { connectFirestoreEmulator, getFirestore } from 'firebase/firestore';
import { connectStorageEmulator, getStorage } from 'firebase/storage';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

export function getFirebaseApp() {
  if (getApps().length) return getApps()[0]!;
  return initializeApp(firebaseConfig);
}

let firestoreEmulatorConnected = false;
let authEmulatorConnected = false;
let storageEmulatorConnected = false;

function asBool(v?: string) {
  return v === 'true' || v === '1';
}

export function getDb() {
  const db = getFirestore(getFirebaseApp());
  if (asBool(import.meta.env.VITE_USE_FIREBASE_EMULATORS) && !firestoreEmulatorConnected) {
    connectFirestoreEmulator(
      db,
      import.meta.env.VITE_FIRESTORE_EMULATOR_HOST ?? '127.0.0.1',
      Number(import.meta.env.VITE_FIRESTORE_EMULATOR_PORT ?? 8080),
    );
    firestoreEmulatorConnected = true;
  }
  return db;
}

export function getAuthClient() {
  const auth = getAuth(getFirebaseApp());
  if (asBool(import.meta.env.VITE_USE_FIREBASE_EMULATORS) && !authEmulatorConnected) {
    connectAuthEmulator(
      auth,
      `http://${import.meta.env.VITE_AUTH_EMULATOR_HOST ?? '127.0.0.1'}:${Number(
        import.meta.env.VITE_AUTH_EMULATOR_PORT ?? 9099,
      )}`,
      { disableWarnings: true },
    );
    authEmulatorConnected = true;
  }
  return auth;
}

export function getStorageClient() {
  const storage = getStorage(getFirebaseApp());
  if (asBool(import.meta.env.VITE_USE_FIREBASE_EMULATORS) && !storageEmulatorConnected) {
    connectStorageEmulator(
      storage,
      import.meta.env.VITE_STORAGE_EMULATOR_HOST ?? '127.0.0.1',
      Number(import.meta.env.VITE_STORAGE_EMULATOR_PORT ?? 9199),
    );
    storageEmulatorConnected = true;
  }
  return storage;
}

