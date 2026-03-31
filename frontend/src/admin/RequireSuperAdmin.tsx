import type { ReactNode } from 'react';
import { useSuperAdminAccess } from './useSuperAdminAccess';

export function RequireSuperAdmin({ children }: { children: ReactNode }) {
  const access = useSuperAdminAccess();

  if (access.status === 'loading') {
    return (
      <div className="min-h-[50vh] flex items-center justify-center">
        <div className="bg-school-paper border-2 border-stone-200 rounded-2xl px-6 py-4 shadow-[4px_4px_0px_0px_rgba(231,229,228,1)] font-semibold text-stone-700">
          Checking super admin access...
        </div>
      </div>
    );
  }

  if (access.status === 'unauthorized') {
    return (
      <div className="max-w-2xl bg-school-paper border-2 border-stone-200 rounded-3xl shadow-[6px_6px_0px_0px_rgba(231,229,228,1)] p-8">
        <h2 className="text-2xl font-extrabold mb-2">Super admin access required</h2>
        <p className="text-stone-600">{access.reason}</p>
      </div>
    );
  }

  return <>{children}</>;
}

