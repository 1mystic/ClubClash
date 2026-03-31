import { useEffect, useMemo, useState } from "react";
import { PageTransition, FadeIn, CardHover } from "@/components/ui/motion";
import { CLUBS } from "@/lib/data";
import { Clock, MapPin } from "lucide-react";
import { format } from "date-fns";
import { useTenant } from "@/tenancy/TenantContext";
import { useUserProfile } from "@/auth/useUserProfile";
import { fetchTenantClubs, fetchTenantEvents, type TenantClub, type TenantEvent } from "@/api/tenantData";

export function Events() {
  const tenant = useTenant();
  const user = useUserProfile();

  const [clubs, setClubs] = useState<TenantClub[]>([]);
  const [events, setEvents] = useState<TenantEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function run() {
      if (tenant.status !== "ready") return;
      if (user.status !== "ready") {
        setLoading(false);
        setError(
          user.status === "unauthenticated"
            ? "Please sign in to view events."
            : "Your user profile is missing. Ask an admin to set your role."
        );
        return;
      }

      setLoading(true);
      setError(null);
      try {
        const [clubList, eventList] = await Promise.all([
          fetchTenantClubs(tenant.tenant.id),
          fetchTenantEvents(tenant.tenant.id),
        ]);
        if (cancelled) return;
        setClubs(clubList);
        setEvents(eventList);
      } catch {
        if (cancelled) return;
        setError("Failed to load events. Check tenant setup and your role.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    run();
    return () => {
      cancelled = true;
    };
  }, [tenant.status, user.status]);

  const clubMetaById = useMemo(() => {
    const map: Record<string, (typeof CLUBS)[number]> = {};
    for (const c of CLUBS) map[c.id] = c;
    return map;
  }, []);

  const sortedEvents = useMemo(() => {
    return [...events]
      .filter((e) => e.date instanceof Date)
      .sort((a, b) => (a.date as Date).getTime() - (b.date as Date).getTime());
  }, [events]);

  const getClubColor = (eventClubId: string) => {
    const club = clubs.find((c) => c.id === eventClubId || c.docId === eventClubId);
    const meta = club ? clubMetaById[club.id] : clubMetaById[eventClubId];
    return club?.color ?? meta?.color ?? "bg-stone-100";
  };

  const getClubName = (eventClubId: string) => {
    const club = clubs.find((c) => c.id === eventClubId || c.docId === eventClubId);
    return club?.name ?? eventClubId;
  };

  return (
    <PageTransition>
      <div className="space-y-8 max-w-5xl mx-auto">
        <header className="mb-12">
          <h1 className="text-4xl font-extrabold tracking-tight mb-4">Upcoming Events</h1>
          <p className="text-xl text-stone-600">Don't miss out on what's happening around campus.</p>
        </header>

        {loading && <div className="text-stone-600">Loading events…</div>}
        {!loading && error && (
          <div className="bg-red-50 border-2 border-red-200 text-red-700 rounded-xl p-4">{error}</div>
        )}

        <div className="grid gap-6">
          {!loading &&
            !error &&
            sortedEvents.map((event, index) => {
              const clubName = getClubName(event.clubId);
              const color = getClubColor(event.clubId);

              return (
                <FadeIn key={event.id} delay={index * 0.1}>
                  <CardHover className="flex flex-col md:flex-row gap-6 p-6">
                    {/* Date Block */}
                    <div className="w-full md:w-32 h-32 rounded-2xl bg-stone-100 border-2 border-stone-200 flex flex-col items-center justify-center text-stone-800 shrink-0">
                      <span className="text-sm font-bold uppercase tracking-widest text-stone-500">
                        {format(event.date as Date, "MMM")}
                      </span>
                      <span className="text-5xl font-black leading-none my-1">
                        {format(event.date as Date, "d")}
                      </span>
                      <span className="text-sm font-semibold">
                        {format(event.date as Date, "EEEE")}
                      </span>
                    </div>

                    {/* Event Details */}
                    <div className="flex-1 flex flex-col justify-center">
                      <div className="flex items-center gap-2 mb-2">
                        <span className={`px-3 py-1 rounded-full text-xs font-bold border-2 border-stone-200 ${color}`}>
                          {event.type || "Event"}
                        </span>
                        <span className="text-stone-500 font-semibold text-sm">{clubName}</span>
                      </div>

                      <h2 className="text-2xl font-bold mb-4">{event.title}</h2>

                      <div className="flex flex-wrap gap-4 text-sm font-medium text-stone-600">
                        <div className="flex items-center gap-1.5">
                          <Clock className="w-4 h-4" />
                          {format(event.date as Date, "h:mm a")}
                        </div>
                        <div className="flex items-center gap-1.5">
                          <MapPin className="w-4 h-4" />
                          {event.location || "TBD"}
                        </div>
                      </div>
                    </div>

                    {/* Action Button */}
                    <div className="flex items-center justify-end md:justify-center shrink-0">
                      <button className="px-6 py-3 bg-stone-900 text-white rounded-xl font-bold hover:bg-stone-800 transition-colors border-2 border-transparent focus:ring-4 focus:ring-stone-200">
                        RSVP
                      </button>
                    </div>
                  </CardHover>
                </FadeIn>
              );
            })}

          {!loading && !error && sortedEvents.length === 0 && (
            <div className="text-stone-500 italic">No upcoming events scheduled.</div>
          )}
        </div>
      </div>
    </PageTransition>
  );
}
