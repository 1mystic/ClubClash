import { connectFunctionsEmulator, getFunctions, httpsCallable } from 'firebase/functions';
import { getFirebaseApp } from './client';

let functionsEmulatorConnected = false;

function asBool(v?: string) {
  return v === 'true' || v === '1';
}

export function getFunctionsClient() {
  const functions = getFunctions(
    getFirebaseApp(),
    import.meta.env.VITE_FUNCTIONS_REGION ?? 'us-central1',
  );
  if (asBool(import.meta.env.VITE_USE_FIREBASE_EMULATORS) && !functionsEmulatorConnected) {
    connectFunctionsEmulator(
      functions,
      import.meta.env.VITE_FUNCTIONS_EMULATOR_HOST ?? '127.0.0.1',
      Number(import.meta.env.VITE_FUNCTIONS_EMULATOR_PORT ?? 5001),
    );
    functionsEmulatorConnected = true;
  }
  return functions;
}

export async function callFunction<TIn, TOut>(name: string, data: TIn): Promise<TOut> {
  const fn = httpsCallable<TIn, TOut>(getFunctionsClient(), name);
  const res = await fn(data);
  return res.data;
}

