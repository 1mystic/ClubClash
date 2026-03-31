import { type FormEvent, useEffect, useMemo, useState } from 'react';
import {
  addDoc,
  collection,
  limit,
  query,
  serverTimestamp,
  updateDoc,
  doc,
  getDocs,
  where,
} from 'firebase/firestore';
import { PageTransition } from '@/components/ui/motion';
import { getDb } from '@/firebase/client';
import { useTenant } from '@/tenancy/TenantContext';
import { useFeature } from '@/features/useFeature';

type Club = {
  docId: string;
  id: string; // original club id used in UI/event.clubId
  name: string;
  description?: string | null;
};
type Event = { id: string; title: string; clubId: string; points?: number };

function validateClub(input: { name: string; description: string }) {
  const errors: string[] = [];
  if (input.name.trim().length < 2) errors.push('Club name must be at least 2 characters.');
  if (input.description.trim().length > 300) errors.push('Club description must be <= 300 characters.');
  return errors;
}

function validateEvent(input: { title: string; clubId: string; points: number }) {
  const errors: string[] = [];
  if (input.title.trim().length < 2) errors.push('Event title must be at least 2 characters.');
  if (!input.clubId) errors.push('Select a club for the event.');
  if (!Number.isInteger(input.points) || input.points < 0) errors.push('Points must be a non-negative integer.');
  return errors;
}

export function AdminDashboard() {
  const tenant = useTenant();
  const leaderboard = useFeature('leaderboard');
  const eventsFeature = useFeature('events');
  const [clubs, setClubs] = useState<Club[]>([]);
  const [events, setEvents] = useState<Event[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  const [clubDocIdEditing, setClubDocIdEditing] = useState<string | null>(null);
  const [clubName, setClubName] = useState('');
  const [clubDescription, setClubDescription] = useState('');

  const [eventTitle, setEventTitle] = useState('');
  const [eventClubId, setEventClubId] = useState('');
  const [eventPoints, setEventPoints] = useState(10);

  const [featureLeaderboard, setFeatureLeaderboard] = useState(leaderboard.enabled);
  const [featureEvents, setFeatureEvents] = useState(eventsFeature.enabled);

  const tenantId = tenant.status === 'ready' ? tenant.tenant.id : null;

  async function loadData() {
    if (!tenantId) return;
    const db = getDb();
    const clubsSnap = await getDocs(
      query(collection(db, 'clubs'), where('tenantId', '==', tenantId), limit(200)),
    );
    setClubs(
      clubsSnap.docs.map((d) => {
        const data = d.data() as any;
        return {
          docId: d.id,
          id: String(data?.id ?? d.id),
          name: String(data?.name ?? ''),
          description: data?.description ?? null,
        };
      }),
    );

    // If the `events` feature is disabled for this tenant, we must not attempt
    // to read `/events` because Firestore rules will deny it for admins.
    const shouldLoadEvents = tenant.status === 'ready' && tenant.tenant.features?.events === true;
    if (!shouldLoadEvents) {
      setEvents([]);
      return;
    }

    const eventsSnap = await getDocs(
      query(collection(db, 'events'), where('tenantId', '==', tenantId), limit(200)),
    );
    setEvents(eventsSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Event, 'id'>) })));
  }

  useEffect(() => {
    if (tenant.status !== 'ready') return;
    setFeatureLeaderboard(tenant.tenant.features?.leaderboard === true);
    setFeatureEvents(tenant.tenant.features?.events === true);
    setError(null);
    loadData().catch(() => setError('Failed to load admin data.'));
  }, [tenant.status, tenantId, eventsFeature.enabled]);

  const clubOptions = useMemo(() => clubs.map((c) => ({ value: c.id, label: c.name })), [clubs]);

  function toClubIdFromName(name: string) {
    return name
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '')
      .slice(0, 40);
  }

  async function handleUpsertClub(e: FormEvent) {
    e.preventDefault();
    if (!tenantId) return;
    setError(null);
    setInfo(null);

    const errors = validateClub({ name: clubName, description: clubDescription });
    if (errors.length) {
      setError(errors[0]!);
      return;
    }

    setBusy(true);
    try {
      const db = getDb();
      if (clubDocIdEditing) {
        await updateDoc(doc(db, 'clubs', clubDocIdEditing), {
          name: clubName.trim(),
          description: clubDescription.trim() || null,
          updatedAt: serverTimestamp(),
        });
        setInfo('Club updated.');
      } else {
        const clubId = toClubIdFromName(clubName);
        if (clubId.length < 2) {
          setError('Club id derived from name must be at least 2 characters.');
          setBusy(false);
          return;
        }
        await addDoc(collection(db, 'clubs'), {
          tenantId,
          id: clubId,
          name: clubName.trim(),
          description: clubDescription.trim() || null,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        setInfo('Club created.');
      }
      setClubDocIdEditing(null);
      setClubName('');
      setClubDescription('');
      await loadData();
    } catch {
      setError('Unable to save club.');
    } finally {
      setBusy(false);
    }
  }

  async function handleCreateEvent(e: FormEvent) {
    e.preventDefault();
    if (!tenantId) return;
    setError(null);
    setInfo(null);

    const errors = validateEvent({ title: eventTitle, clubId: eventClubId, points: eventPoints });
    if (errors.length) {
      setError(errors[0]!);
      return;
    }

    setBusy(true);
    try {
      const db = getDb();
      await addDoc(collection(db, 'events'), {
        tenantId,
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
      setEventTitle('');
      setEventClubId('');
      setEventPoints(10);
      setInfo('Event created.');
      await loadData();
    } catch {
      setError('Unable to create event.');
    } finally {
      setBusy(false);
    }
  }

  async function handleToggleFeatures(e: FormEvent) {
    e.preventDefault();
    if (!tenantId) return;
    setBusy(true);
    setError(null);
    setInfo(null);
    try {
      const db = getDb();
      await updateDoc(doc(db, 'tenants', tenantId), {
        features: {
          leaderboard: featureLeaderboard,
          events: featureEvents,
          certificates: false,
        },
        updatedAt: serverTimestamp(),
      });
      setInfo('Feature toggles updated.');
    } catch {
      setError('Unable to update feature toggles.');
    } finally {
      setBusy(false);
    }
  }

  function startEditClub(club: Club) {
    setClubDocIdEditing(club.docId);
    setClubName(club.name);
    setClubDescription(club.description ?? '');
  }

  return (
    <PageTransition>
      <div className="space-y-8 max-w-6xl">
        <header>
          <h1 className="text-4xl font-extrabold tracking-tight mb-2">Admin Dashboard</h1>
          <p className="text-stone-600">Manage clubs, events, branding, and tenant feature flags.</p>
        </header>

        {error && <div className="bg-red-50 border-2 border-red-200 text-red-700 rounded-xl p-3">{error}</div>}
        {info && <div className="bg-emerald-50 border-2 border-emerald-200 text-emerald-700 rounded-xl p-3">{info}</div>}

        <section className="grid lg:grid-cols-2 gap-6">
          <form onSubmit={handleUpsertClub} className="bg-school-paper border-2 border-stone-200 rounded-3xl p-6 space-y-4">
            <h2 className="text-2xl font-bold">{clubDocIdEditing ? 'Edit Club' : 'Create Club'}</h2>
            <input
              value={clubName}
              onChange={(e) => setClubName(e.target.value)}
              placeholder="Club name"
              className="w-full px-4 py-3 rounded-xl border-2 border-stone-200 bg-white"
              required
            />
            <textarea
              value={clubDescription}
              onChange={(e) => setClubDescription(e.target.value)}
              placeholder="Club description"
              rows={4}
              className="w-full px-4 py-3 rounded-xl border-2 border-stone-200 bg-white"
            />
            <div className="flex gap-3">
              <button disabled={busy} className="px-5 py-3 rounded-xl bg-stone-900 text-white font-semibold">
                {clubDocIdEditing ? 'Save Club' : 'Create Club'}
              </button>
              {clubDocIdEditing && (
                <button
                  type="button"
                  className="px-5 py-3 rounded-xl border-2 border-stone-200 font-semibold"
                  onClick={() => {
                    setClubDocIdEditing(null);
                    setClubName('');
                    setClubDescription('');
                  }}
                >
                  Cancel
                </button>
              )}
            </div>
          </form>

          <div className="bg-school-paper border-2 border-stone-200 rounded-3xl p-6">
            <h2 className="text-2xl font-bold mb-4">Existing Clubs</h2>
            <div className="space-y-3 max-h-72 overflow-auto pr-1">
              {clubs.map((club) => (
                <div key={club.id} className="border-2 border-stone-100 rounded-xl p-3 flex items-start justify-between gap-4">
                  <div>
                    <div className="font-bold">{club.name}</div>
                    <div className="text-sm text-stone-600">{club.description || 'No description'}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => startEditClub(club)}
                    className="px-3 py-1.5 text-sm rounded-lg border-2 border-stone-200 font-semibold"
                  >
                    Edit
                  </button>
                </div>
              ))}
              {!clubs.length && <div className="text-stone-500">No clubs yet.</div>}
            </div>
          </div>
        </section>

        <section className="grid lg:grid-cols-2 gap-6">
          {eventsFeature.enabled ? (
            <form onSubmit={handleCreateEvent} className="bg-school-paper border-2 border-stone-200 rounded-3xl p-6 space-y-4">
              <h2 className="text-2xl font-bold">Create Event</h2>
              <input
                value={eventTitle}
                onChange={(e) => setEventTitle(e.target.value)}
                placeholder="Event title"
                className="w-full px-4 py-3 rounded-xl border-2 border-stone-200 bg-white"
                required
              />
              <select
                value={eventClubId}
                onChange={(e) => setEventClubId(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border-2 border-stone-200 bg-white"
                required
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
                required
              />
              <button disabled={busy} className="px-5 py-3 rounded-xl bg-stone-900 text-white font-semibold">
                Create Event
              </button>
            </form>
          ) : (
            <div className="bg-school-paper border-2 border-stone-200 rounded-3xl p-6">
              <h2 className="text-2xl font-bold mb-2">Create Event</h2>
              <p className="text-stone-600">Events are disabled for this tenant. Enable the `events` feature to create events.</p>
            </div>
          )}

          <div className="bg-school-paper border-2 border-stone-200 rounded-3xl p-6">
            <h2 className="text-2xl font-bold mb-4">Recent Events</h2>
            <div className="space-y-3 max-h-72 overflow-auto pr-1">
              {events.map((event) => (
                <div key={event.id} className="border-2 border-stone-100 rounded-xl p-3">
                  <div className="font-bold">{event.title}</div>
                  <div className="text-sm text-stone-600">Points: {event.points ?? 0}</div>
                </div>
              ))}
              {!events.length && <div className="text-stone-500">No events yet.</div>}
            </div>
          </div>
        </section>

        <section className="grid lg:grid-cols-2 gap-6">
          <form onSubmit={handleToggleFeatures} className="bg-school-paper border-2 border-stone-200 rounded-3xl p-6 space-y-4">
            <h2 className="text-2xl font-bold">Feature Toggles</h2>
            <label className="flex items-center gap-3">
              <input
                type="checkbox"
                checked={featureLeaderboard}
                onChange={(e) => setFeatureLeaderboard(e.target.checked)}
              />
              <span className="font-medium">Leaderboard</span>
            </label>
            <label className="flex items-center gap-3">
              <input
                type="checkbox"
                checked={featureEvents}
                onChange={(e) => setFeatureEvents(e.target.checked)}
              />
              <span className="font-medium">Events</span>
            </label>
            <button disabled={busy} className="px-5 py-3 rounded-xl bg-stone-900 text-white font-semibold">
              Save Features
            </button>
          </form>
          <div className="bg-school-paper border-2 border-stone-200 rounded-3xl p-6 space-y-3">
            <h2 className="text-2xl font-bold">Brand Logo</h2>
            <p className="text-stone-600">
              Storage is not available on Spark, so logo upload is disabled. You can still set `tenants/{tenantId}.logoUrl`
              from Firestore if you have a hosted image URL.
            </p>
          </div>
        </section>
      </div>
    </PageTransition>
  );
}

