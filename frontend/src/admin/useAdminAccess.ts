import { useEffect, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { getAuthClient, getDb } from '@/firebase/client';
import { useTenant } from '@/tenancy/TenantContext';

type AdminAccessState =
  | { status: 'loading' }
  | { status: 'unauthorized'; reason: string }
  | { status: 'authorized'; uid: string };

export function useAdminAccess(): AdminAccessState {
  const tenant = useTenant();
  const [state, setState] = useState<AdminAccessState>({ status: 'loading' });

  useEffect(() => {
    if (tenant.status !== 'ready') return;
    const auth = getAuthClient();
    const db = getDb();

    const unsub = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        setState({ status: 'unauthorized', reason: 'Sign in required for admin access.' });
        return;
      }

      const snap = await getDoc(doc(db, 'users', user.uid));
      if (!snap.exists()) {
        setState({ status: 'unauthorized', reason: 'User profile not found.' });
        return;
      }

      const data = snap.data() as { tenantId?: string; role?: string };
      if (data.tenantId !== tenant.tenant.id) {
        setState({ status: 'unauthorized', reason: 'User does not belong to this tenant.' });
        return;
      }

      if (data.role !== 'admin' && data.role !== 'owner') {
        setState({ status: 'unauthorized', reason: 'Admin role is required.' });
        return;
      }

      setState({ status: 'authorized', uid: user.uid });
    });

    return () => unsub();
  }, [tenant]);

  return state;
}

