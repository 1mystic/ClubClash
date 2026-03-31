import { doc, getDoc } from 'firebase/firestore';
import { getDb } from '@/firebase/client';
import type { TenantConfig } from './types';

let cacheBySubdomain: Record<string, TenantConfig | null> = {};

function normalizeTenantDoc(id: string, data: any): TenantConfig {
  return {
    id,
    name: String(data?.name ?? id),
    subdomain: String(data?.subdomain ?? id),
    logoUrl: data?.logoUrl ?? null,
    theme: data?.theme ?? undefined,
    features: data?.features ?? undefined,
  };
}

export async function fetchTenantBySubdomain(subdomain: string): Promise<TenantConfig | null> {
  const key = subdomain.toLowerCase();
  if (key in cacheBySubdomain) return cacheBySubdomain[key] ?? null;

  const db = getDb();

  // Convention: tenant document id == subdomain (e.g. tenants/iitm).
  const byIdSnap = await getDoc(doc(db, 'tenants', key));
  if (byIdSnap.exists()) {
    const tenant = normalizeTenantDoc(byIdSnap.id, byIdSnap.data());
    cacheBySubdomain[key] = tenant;
    return tenant;
  }

  cacheBySubdomain[key] = null;
  return null;
}

