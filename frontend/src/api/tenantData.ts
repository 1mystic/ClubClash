import { collection, getDocs, query, where, limit, Timestamp } from 'firebase/firestore';
import { getDb } from '@/firebase/client';

export type TenantClub = {
  // Firestore document id (may include tenant prefix)
  docId: string;
  // Original club id (e.g. "coding"), not the Firestore doc id
  id: string;
  name: string;
  description?: string | null;
  points?: number;
  members?: number;
  color?: string;
  achievements?: string[];
};

export type TenantEvent = {
  id: string;
  clubId: string; // original club id
  title: string;
  description?: string | null;
  points?: number;
  date?: Date | null;
  location?: string;
  type?: string;
};

function toDateSafe(v: unknown): Date | null {
  if (!v) return null;
  if (v instanceof Date) return v;
  // Firestore Timestamp
  if (typeof v === 'object' && v && (v as any) instanceof Timestamp) return (v as Timestamp).toDate();
  // Some builds may not preserve instanceof
  if (typeof v === 'object' && v && typeof (v as any).toDate === 'function') {
    return (v as any).toDate();
  }
  return null;
}

export async function fetchTenantClubs(tenantId: string): Promise<TenantClub[]> {
  const db = getDb();
  const qs = await getDocs(query(collection(db, 'clubs'), where('tenantId', '==', tenantId), limit(500)));
  return qs.docs.map((d) => {
    const data = d.data() as any;
    return {
      docId: d.id,
      id: String(data?.id ?? d.id),
      name: String(data?.name ?? ''),
      description: data?.description ?? null,
      points: data?.points ?? 0,
      members: data?.members ?? 0,
      color: data?.color,
      achievements: data?.achievements ?? [],
    };
  });
}

export async function fetchTenantEvents(tenantId: string): Promise<TenantEvent[]> {
  const db = getDb();
  const qs = await getDocs(query(collection(db, 'events'), where('tenantId', '==', tenantId), limit(500)));
  return qs.docs.map((d) => {
    const data = d.data() as any;
    return {
      id: String(data?.id ?? d.id),
      clubId: String(data?.clubId ?? ''),
      title: String(data?.title ?? ''),
      description: data?.description ?? null,
      points: data?.points ?? 0,
      date: toDateSafe(data?.date) ?? toDateSafe(data?.createdAt),
      location: data?.location ?? '',
      type: data?.type ?? '',
    };
  });
}

