import { useEffect, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { getAuthClient, getDb } from '@/firebase/client';
import { useTenant } from '@/tenancy/TenantContext';

type SuperAdminState =
  | { status: 'loading' }
  | { status: 'unauthorized'; reason: string }
  | { status: 'authorized'; uid: string };

export function useSuperAdminAccess(): SuperAdminState {
  // Tenant is not required for super-admin access, but we keep it in deps to re-check after tenant load.
  useTenant();

  const [state, setState] = useState<SuperAdminState>({ status: 'loading' });

  useEffect(() => {
    const auth = getAuthClient();
    const db = getDb();

    const unsub = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        setState({ status: 'unauthorized', reason: 'Sign in required.' });
        return;
      }

      const snap = await getDoc(doc(db, 'users', user.uid));
      if (!snap.exists) {
        setState({ status: 'unauthorized', reason: 'User profile not found.' });
        return;
      }

      const data = snap.data() as any;
      if (data.role !== 'superAdmin') {
        setState({ status: 'unauthorized', reason: 'Super admin role required.' });
        return;
      }

      setState({ status: 'authorized', uid: user.uid });
    });

    return () => unsub();
  }, []);

  return state;
}

