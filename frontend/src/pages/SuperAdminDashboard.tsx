import { useEffect, useMemo, useState } from 'react';
import {
  addDoc,
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  serverTimestamp,
  query,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { PageTransition } from '@/components/ui/motion';
import { getDb } from '@/firebase/client';
import { useSuperAdminAccess } from '@/admin/useSuperAdminAccess';
import { CLUBS, EVENTS } from '@/lib/data';
import { useTenant } from '@/tenancy/TenantContext';

type Tenant = {
  id: string;
  name: string;
  subdomain: string;
  features?: { leaderboard?: boolean; events?: boolean; certificates?: boolean };
};

type Club = {
  docId: string;
  id: string; // original club id
  tenantId: string;
  name: string;
  description?: string | null;
};
type Event = { id: string; tenantId: string; clubId: string; title: string; points?: number };

function validateClubInput(input: { name: string; description?: string }) {
  if (input.name.trim().length < 2) return 'Club name must be at least 2 characters.';
  if (input.description && input.description.trim().length > 300) return 'Club description must be <= 300 characters.';
  return null;
}

function validateEventInput(input: { title: string; clubId: string; points: number }) {
  if (input.title.trim().length < 2) return 'Event title must be at least 2 characters.';
  if (!input.clubId) return 'Select a club.';
  if (!Number.isInteger(input.points) || input.points < 0) return 'Points must be a non-negative integer.';
  return null;
}

export function SuperAdminDashboard() {
  // Hard guard: even if route guard fails, rules will block reads/writes without correct role.
  const _access = useSuperAdminAccess();
  const tenant = useTenant();

  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [clubs, setClubs] = useState<Club[]>([]);
  const [events, setEvents] = useState<Event[]>([]);

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  const [selectedTenantId, setSelectedTenantId] = useState<string>('');

  // Create club
  const [clubName, setClubName] = useState('');
  const [clubDescription, setClubDescription] = useState('');

  // Create event
  const [eventTitle, setEventTitle] = useState('');
  const [eventClubId, setEventClubId] = useState('');
  const [eventPoints, setEventPoints] = useState(10);

  // Feature toggles
  const [featureLeaderboard, setFeatureLeaderboard] = useState(false);
  const [featureEvents, setFeatureEvents] = useState(false);

  // Create tenant
  const [newTenantSubdomain, setNewTenantSubdomain] = useState('');
  const [newTenantName, setNewTenantName] = useState('');

  const db = getDb();

  async function loadTenants() {
    const qs = await getDocs(collection(db, 'tenants'));
    const list: Tenant[] = qs.docs.map((d) => {
      const data = d.data() as any;
      return {
        id: d.id,
        name: String(data?.name ?? d.id),
        subdomain: String(data?.subdomain ?? d.id),
        features: data?.features ?? undefined,
      };
    });

    let nextList = list;
    if (list.length === 0) {
      const fallbackTenantId =
        tenant.status === 'ready'
          ? tenant.tenant.id
          : (import.meta.env.VITE_DEFAULT_TENANT as string | undefined);

      if (fallbackTenantId) {
        const snap = await getDoc(doc(db, 'tenants', fallbackTenantId));
        if (snap.exists()) {
          const data = snap.data() as any;
          nextList = [
            {
              id: snap.id,
              name: String(data?.name ?? snap.id),
              subdomain: String(data?.subdomain ?? snap.id),
              features: data?.features ?? undefined,
            },
          ];
        }
      }
    }

    setTenants(nextList);
    if (!selectedTenantId && nextList[0]) setSelectedTenantId(nextList[0]!.id);
  }

  async function loadTenantScopedData(tenantId: string) {
    const clubsSnap = await getDocs(
      query(collection(db, 'clubs'), where('tenantId', '==', tenantId), limit(200)),
    );
    setClubs(
      clubsSnap.docs.map((d) => {
        const data = d.data() as any;
        return {
          docId: d.id,
          id: String(data?.id ?? d.id),
          tenantId: String(data?.tenantId ?? tenantId),
          name: String(data?.name ?? ''),
          description: data?.description ?? null,
        };
      }),
    );

    const eventsSnap = await getDocs(
      query(collection(db, 'events'), where('tenantId', '==', tenantId), limit(200)),
    );
    setEvents(eventsSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Event, 'id'>) })));
  }

  useEffect(() => {
    loadTenants().catch(() => setError('Failed to load tenants.'));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!selectedTenantId) return;
    loadTenantScopedData(selectedTenantId).catch(() => setError('Failed to load tenant data.'));

    const t = tenants.find((x) => x.id === selectedTenantId);
    if (t?.features) {
      setFeatureLeaderboard(t.features.leaderboard === true);
      setFeatureEvents(t.features.events === true);
    }
  }, [selectedTenantId]);

  const clubOptions = useMemo(() => clubs.map((c) => ({ value: c.id, label: c.name })), [clubs]);

  async function handleCreateClub() {
    if (!selectedTenantId) return;
    setError(null);
    setInfo(null);
    const msg = validateClubInput({ name: clubName, description: clubDescription });
    if (msg) {
      setError(msg);
      return;
    }

    setBusy(true);
    try {
      const clubKey = clubName
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '')
        .slice(0, 40);
      if (clubKey.length < 2) {
        setError('Club id derived from name must be at least 2 characters.');
        setBusy(false);
        return;
      }
      await addDoc(collection(db, 'clubs'), {
        tenantId: selectedTenantId,
        id: clubKey,
        name: clubName.trim(),
        description: clubDescription.trim() || null,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setInfo('Club created.');
      setClubName('');
      setClubDescription('');
      await loadTenantScopedData(selectedTenantId);
    } catch {
      setError('Unable to create club.');
    } finally {
      setBusy(false);
    }
  }

  async function handleCreateEvent() {
    if (!selectedTenantId) return;
    setError(null);
    setInfo(null);
    const msg = validateEventInput({ title: eventTitle, clubId: eventClubId, points: eventPoints });
    if (msg) {
      setError(msg);
      return;
    }

    setBusy(true);
    try {
      await addDoc(collection(db, 'events'), {
        tenantId: selectedTenantId,
        clubId: eventClubId,
        title: eventTitle.trim(),
        points: eventPoints,
        description: null,
        date: serverTimestamp(),
        location: '',
        type: '',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setInfo('Event created.');
      setEventTitle('');
      setEventClubId('');
      setEventPoints(10);
      await loadTenantScopedData(selectedTenantId);
    } catch {
      setError('Unable to create event.');
    } finally {
      setBusy(false);
    }
  }

  async function handleSaveFeatures() {
    if (!selectedTenantId) return;
    setError(null);
    setInfo(null);
    setBusy(true);
    try {
      await updateDoc(doc(db, 'tenants', selectedTenantId), {
        features: {
          leaderboard: featureLeaderboard,
          events: featureEvents,
          certificates: false,
        },
        updatedAt: serverTimestamp(),
      });
      setInfo('Tenant features saved.');
      await loadTenants();
    } catch {
      setError('Unable to save features.');
    } finally {
      setBusy(false);
    }
  }

  async function handleSeedSampleData() {
    if (!selectedTenantId) return;
    setError(null);
    setInfo(null);
    setBusy(true);

    try {
      const db = getDb();

      // Ensure all key feature flags are enabled for the tenant.
      await setDoc(
        doc(db, 'tenants', selectedTenantId),
        {
          features: {
            leaderboard: true,
            events: true,
            certificates: true,
          },
          updatedAt: serverTimestamp(),
        },
        { merge: true },
      );
      setFeatureLeaderboard(true);
      setFeatureEvents(true);

      // Clubs
      await Promise.all(
        CLUBS.map(async (club) => {
          const docId = `${selectedTenantId}_${club.id}`;
          await setDoc(doc(db, 'clubs', docId), {
            tenantId: selectedTenantId,
            id: club.id,
            clubKey: club.id,
            name: club.name,
            description: club.description,
            points: club.points,
            members: club.members,
            color: club.color,
            // Store achievements; UI can render from this if/when we wire it to Firestore.
            achievements: club.achievements,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }),
      );

      // Events (store a deterministic join to the seeded club doc)
      await Promise.all(
        EVENTS.map(async (event) => {
          const docId = `${selectedTenantId}_${event.id}`;
          await setDoc(doc(db, 'events', docId), {
            tenantId: selectedTenantId,
            id: event.id,
            eventKey: event.id,
            clubId: event.clubId, // original club id (e.g. "coding")
            clubKey: event.clubId,
            title: event.title,
            points: 10,
            description: `${event.type} • ${event.location}`,
            // Keep `date` for future UI wiring.
            date: event.date,
            location: event.location,
            type: event.type,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }),
      );

      // Refresh local state
      await loadTenantScopedData(selectedTenantId);
      setInfo('Seeded demo clubs & events into Firestore.');
    } catch (e: any) {
      const msg = e?.message ? String(e.message) : 'Unknown error';
      setError(`Seeding failed: ${msg}`);
    } finally {
      setBusy(false);
    }
  }

  async function handleCreateTenant() {
    setError(null);
    setInfo(null);
    const sub = newTenantSubdomain.trim().toLowerCase();
    if (sub.length < 2) {
      setError('Subdomain must be at least 2 characters.');
      return;
    }
    if (newTenantName.trim().length < 2) {
      setError('Tenant name must be at least 2 characters.');
      return;
    }

    setBusy(true);
    try {
      await setDoc(doc(db, 'tenants', sub), {
        id: sub,
        name: newTenantName.trim(),
        subdomain: sub,
        logoUrl: null,
        theme: {
          primaryColor: '#0f172a',
          secondaryColor: '#f59e0b',
        },
        features: {
          leaderboard: true,
          events: true,
          certificates: false,
        },
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setInfo('Tenant created.');
      setNewTenantSubdomain('');
      setNewTenantName('');
      await loadTenants();
    } catch {
      setError('Unable to create tenant.');
    } finally {
      setBusy(false);
    }
  }

  if (_access.status === 'loading') {
    return (
      <PageTransition>
        <div className="min-h-[50vh] flex items-center justify-center">
          <div className="bg-school-paper border-2 border-stone-200 rounded-2xl px-6 py-4 shadow-[4px_4px_0px_0px_rgba(231,229,228,1)] font-semibold text-stone-700">
            Checking super admin access...
          </div>
        </div>
      </PageTransition>
    );
  }

  if (_access.status !== 'authorized') {
    return (
      <PageTransition>
        <div className="max-w-2xl bg-school-paper border-2 border-stone-200 rounded-3xl shadow-[6px_6px_0px_0px_rgba(231,229,228,1)] p-8">
          <h2 className="text-2xl font-extrabold mb-2">Super admin access required</h2>
          <p className="text-stone-600">{_access.reason}</p>
        </div>
      </PageTransition>
    );
  }

  return (
    <PageTransition>
      <div className="space-y-8 max-w-6xl">
        <header>
          <h1 className="text-4xl font-extrabold tracking-tight mb-2">Super Admin Portal</h1>
          <p className="text-stone-600">Manage all tenants, clubs, events, and feature flags.</p>
        </header>

        {error && <div className="bg-red-50 border-2 border-red-200 text-red-700 rounded-xl p-3">{error}</div>}
        {info && <div className="bg-emerald-50 border-2 border-emerald-200 text-emerald-700 rounded-xl p-3">{info}</div>}

        <section className="bg-school-paper border-2 border-stone-200 rounded-3xl p-6 space-y-4">
          <div className="flex flex-col md:flex-row gap-4 md:items-end">
            <div className="flex-1">
              <label className="text-sm font-semibold text-stone-600">Tenant</label>
              <select
                value={selectedTenantId}
                onChange={(e) => setSelectedTenantId(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border-2 border-stone-200 bg-white"
              >
                {tenants.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name} ({t.subdomain})
                  </option>
                ))}
              </select>
            </div>
            <div className="flex-1">
              <label className="text-sm font-semibold text-stone-600">Feature toggles</label>
              <div className="flex flex-col gap-2 mt-2">
                <label className="flex items-center gap-3">
                  <input type="checkbox" checked={featureLeaderboard} onChange={(e) => setFeatureLeaderboard(e.target.checked)} />
                  <span className="font-medium">Leaderboard</span>
                </label>
                <label className="flex items-center gap-3">
                  <input type="checkbox" checked={featureEvents} onChange={(e) => setFeatureEvents(e.target.checked)} />
                  <span className="font-medium">Events</span>
                </label>
              </div>
            </div>
          </div>
          <div className="flex gap-3">
            <button disabled={busy} onClick={handleSaveFeatures} className="px-5 py-3 rounded-xl bg-stone-900 text-white font-semibold">
              Save features
            </button>
              <button
                disabled={busy || !selectedTenantId}
                onClick={handleSeedSampleData}
                className="px-5 py-3 rounded-xl border-2 border-stone-200 font-semibold"
                type="button"
              >
                Seed demo data
              </button>
          </div>
        </section>

        <section className="bg-school-paper border-2 border-stone-200 rounded-3xl p-6 space-y-4">
          <h2 className="text-2xl font-bold">Create Tenant</h2>
          <div className="grid md:grid-cols-2 gap-4">
            <input
              value={newTenantName}
              onChange={(e) => setNewTenantName(e.target.value)}
              placeholder="Tenant name"
              className="w-full px-4 py-3 rounded-xl border-2 border-stone-200 bg-white"
            />
            <input
              value={newTenantSubdomain}
              onChange={(e) => setNewTenantSubdomain(e.target.value)}
              placeholder="Tenant subdomain (doc id), e.g. iitb"
              className="w-full px-4 py-3 rounded-xl border-2 border-stone-200 bg-white"
            />
          </div>
          <div className="flex gap-3">
            <button disabled={busy} onClick={handleCreateTenant} className="px-5 py-3 rounded-xl bg-stone-900 text-white font-semibold">
              Create tenant
            </button>
          </div>
        </section>

        <section className="grid lg:grid-cols-2 gap-6">
          <div className="bg-school-paper border-2 border-stone-200 rounded-3xl p-6 space-y-4">
            <h2 className="text-2xl font-bold">Create Club</h2>
            <input
              value={clubName}
              onChange={(e) => setClubName(e.target.value)}
              placeholder="Club name"
              className="w-full px-4 py-3 rounded-xl border-2 border-stone-200 bg-white"
            />
            <textarea
              value={clubDescription}
              onChange={(e) => setClubDescription(e.target.value)}
              placeholder="Club description"
              rows={4}
              className="w-full px-4 py-3 rounded-xl border-2 border-stone-200 bg-white"
            />
            <button disabled={busy} onClick={handleCreateClub} className="px-5 py-3 rounded-xl bg-stone-900 text-white font-semibold">
              Create club
            </button>
          </div>

          <div className="bg-school-paper border-2 border-stone-200 rounded-3xl p-6 space-y-4">
            <h2 className="text-2xl font-bold">Create Event</h2>
            <input
              value={eventTitle}
              onChange={(e) => setEventTitle(e.target.value)}
              placeholder="Event title"
              className="w-full px-4 py-3 rounded-xl border-2 border-stone-200 bg-white"
            />
            <select
              value={eventClubId}
              onChange={(e) => setEventClubId(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border-2 border-stone-200 bg-white"
            >
              <option value="">Select club</option>
              {clubOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
            <input
              type="number"
              min={0}
              value={eventPoints}
              onChange={(e) => setEventPoints(Number(e.target.value))}
              placeholder="Points"
              className="w-full px-4 py-3 rounded-xl border-2 border-stone-200 bg-white"
            />
            <button disabled={busy} onClick={handleCreateEvent} className="px-5 py-3 rounded-xl bg-stone-900 text-white font-semibold">
              Create event
            </button>
          </div>
        </section>

        <section className="grid lg:grid-cols-2 gap-6">
          <div className="bg-school-paper border-2 border-stone-200 rounded-3xl p-6">
            <h2 className="text-2xl font-bold mb-4">Clubs</h2>
            <div className="space-y-3 max-h-72 overflow-auto pr-1">
              {clubs.map((c) => (
                <div key={c.id} className="border-2 border-stone-100 rounded-xl p-3">
                  <div className="font-bold">{c.name}</div>
                  <div className="text-sm text-stone-600">{c.description || 'No description'}</div>
                </div>
              ))}
              {!clubs.length && <div className="text-stone-500">No clubs yet.</div>}
            </div>
          </div>

          <div className="bg-school-paper border-2 border-stone-200 rounded-3xl p-6">
            <h2 className="text-2xl font-bold mb-4">Events</h2>
            <div className="space-y-3 max-h-72 overflow-auto pr-1">
              {events.map((ev) => (
                <div key={ev.id} className="border-2 border-stone-100 rounded-xl p-3">
                  <div className="font-bold">{ev.title}</div>
                  <div className="text-sm text-stone-600">Points: {ev.points ?? 0}</div>
                </div>
              ))}
              {!events.length && <div className="text-stone-500">No events yet.</div>}
            </div>
          </div>
        </section>
      </div>
    </PageTransition>
  );
}

