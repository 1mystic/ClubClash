import { useEffect, useMemo, useState } from 'react';
import { GoogleAuthProvider, onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth';
import { getAuthClient } from '@/firebase/client';
import { LogIn, LogOut } from 'lucide-react';

export function AuthControls() {
  const auth = getAuthClient();

  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const provider = useMemo(() => new GoogleAuthProvider(), []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      setUserEmail(user?.email ?? null);
      setError(null);
    });
    return () => unsub();
  }, [auth]);

  async function handleSignIn() {
    setError(null);
    setBusy(true);
    try {
      await signInWithPopup(auth, provider);
    } catch (e: any) {
      setError(e?.message ?? 'Unable to sign in.');
    } finally {
      setBusy(false);
    }
  }

  async function handleSignOut() {
    setError(null);
    setBusy(true);
    try {
      await signOut(auth);
    } catch (e: any) {
      setError(e?.message ?? 'Unable to sign out.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-3">
      {error && <div className="text-sm text-red-700 bg-red-50 border-2 border-red-200 rounded-xl p-3">{error}</div>}

      {userEmail ? (
        <div className="flex flex-col gap-2">
          <div className="text-xs font-semibold text-stone-500 uppercase tracking-wider">Signed in</div>
          <div className="text-stone-800 text-sm font-medium break-words">{userEmail}</div>
          <button
            type="button"
            onClick={handleSignOut}
            disabled={busy}
            className="w-full px-4 py-3 rounded-xl bg-stone-900 text-white font-semibold flex items-center justify-center gap-2 disabled:opacity-60"
          >
            <LogOut className="w-4 h-4" />
            Sign out
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={handleSignIn}
          disabled={busy}
          className="w-full px-4 py-3 rounded-xl bg-stone-900 text-white font-semibold flex items-center justify-center gap-2 disabled:opacity-60"
        >
          <LogIn className="w-4 h-4" />
          Sign in with Google
        </button>
      )}
    </div>
  );
}

