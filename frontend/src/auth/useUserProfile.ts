import { useEffect, useState } from 'react';
import { doc, getDoc } from 'firebase/firestore';
import { onAuthStateChanged } from 'firebase/auth';
import { getAuthClient, getDb } from '@/firebase/client';

type Role = 'admin' | 'owner' | 'member' | 'superAdmin';

type UserProfileState =
  | { status: 'loading' }
  | { status: 'unauthenticated' }
  | { status: 'missing'; uid: string }
  | { status: 'ready'; uid: string; tenantId: string; role: Role };

export function useUserProfile(): UserProfileState {
  const [state, setState] = useState<UserProfileState>({ status: 'loading' });

  useEffect(() => {
    const auth = getAuthClient();
    const db = getDb();

    const unsub = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        setState({ status: 'unauthenticated' });
        return;
      }

      const snap = await getDoc(doc(db, 'users', user.uid));
      if (!snap.exists) {
        setState({ status: 'missing', uid: user.uid });
        return;
      }

      const data = snap.data() as any;
      if (!data.tenantId || !data.role) {
        setState({ status: 'missing', uid: user.uid });
        return;
      }

      setState({
        status: 'ready',
        uid: user.uid,
        tenantId: String(data.tenantId),
        role: data.role as Role,
      });
    });

    return () => unsub();
  }, []);

  return state;
}

