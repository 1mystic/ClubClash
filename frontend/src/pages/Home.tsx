import { useEffect, useMemo, useState } from "react";
import { PageTransition, FadeIn, CardHover } from "@/components/ui/motion";
import { CLUBS, SHOWCASES } from "@/lib/data";
import { Trophy, ArrowRight, Heart, Calendar } from "lucide-react";
import { Link } from "react-router-dom";
import { format } from "date-fns";
import { useTenant } from "@/tenancy/TenantContext";
import { useUserProfile } from "@/auth/useUserProfile";
import { fetchTenantClubs, fetchTenantEvents, type TenantClub, type TenantEvent } from "@/api/tenantData";

export function Home() {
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
            ? "Please sign in to view your tenant."
            : "Your user profile is missing. Ask an admin to set your role."
        );
        return;
      }
      setLoading(true);
      setError(null);
      try {
        const listClubs = await fetchTenantClubs(tenant.tenant.id);
        const listEvents = await fetchTenantEvents(tenant.tenant.id);
        if (cancelled) return;
        setClubs(listClubs);
        setEvents(listEvents);
      } catch {
        if (cancelled) return;
        setError("Failed to load tenant data.");
      } finally {
        if (cancelled) return;
        setLoading(false);
      }
    }
    run();
    return () => {
      cancelled = true;
    };
  }, [tenant.status, user.status]);

  const topClubs = useMemo(() => {
    return [...clubs].sort((a, b) => (b.points ?? 0) - (a.points ?? 0)).slice(0, 3);
  }, [clubs]);

  const upcomingEvents = useMemo(() => {
    return [...events]
      .filter((e) => e.date instanceof Date)
      .sort((a, b) => (a.date?.getTime() ?? 0) - (b.date?.getTime() ?? 0))
      .slice(0, 3);
  }, [events]);

  const clubMetaById = useMemo(() => {
    const map: Record<string, (typeof CLUBS)[number]> = {};
    for (const c of CLUBS) map[c.id] = c;
    return map;
  }, []);

  return (
    <PageTransition>
      <div className="space-y-12">
        {loading && <div className="text-stone-600">Loading tenant…</div>}
        {!loading && error && (
          <div className="bg-red-50 border-2 border-red-200 text-red-700 rounded-xl p-4">{error}</div>
        )}
        {/* Hero Section */}
        <header className="flex flex-col md:flex-row gap-8 items-center justify-between">
          <div className="max-w-xl">
            <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight leading-tight mb-4">
              Where Passions <span className="text-stone-400 italic">Collide</span>.
            </h1>
            <p className="text-lg text-stone-600 mb-6">
              Join a club, earn points, and climb the leaderboard. The ultimate school club experience starts here.
            </p>
            <div className="flex gap-4">
              <Link to="/app/clubs" className="px-6 py-3 bg-stone-900 text-white rounded-xl font-semibold border-2 border-transparent hover:bg-stone-800 transition-colors">
                Explore Clubs
              </Link>
              <Link to="/app/leaderboard" className="px-6 py-3 bg-white text-stone-900 rounded-xl font-semibold border-2 border-stone-200 shadow-[2px_2px_0px_0px_rgba(231,229,228,1)] hover:bg-stone-50 transition-colors">
                View Rankings
              </Link>
            </div>
          </div>
          <div className="relative w-full md:w-1/3 aspect-square max-w-sm">
            <div className="absolute inset-0 bg-school-accent-yellow rounded-full blur-3xl opacity-50"></div>
            <div className="relative h-full w-full bg-school-paper rounded-3xl border-2 border-stone-200 shadow-[8px_8px_0px_0px_rgba(231,229,228,1)] p-6 flex flex-col justify-center items-center rotate-3 hover:rotate-0 transition-transform duration-500">
              <Trophy className="w-24 h-24 text-stone-800 mb-4" />
              <h3 className="text-2xl font-bold text-center">Season 4</h3>
              <p className="text-stone-500 font-medium">In Progress</p>
            </div>
          </div>
        </header>

        {/* Top Clubs & Upcoming Events */}
        <div className="grid md:grid-cols-2 gap-8">
          <FadeIn delay={0.1}>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold flex items-center gap-2">
                <Trophy className="w-6 h-6 text-yellow-500" /> Top Clubs
              </h2>
              <Link to="/app/leaderboard" className="text-sm font-semibold text-stone-500 hover:text-stone-900 flex items-center gap-1">
                See all <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="space-y-4">
              {topClubs.map((club, index) => {
                const meta = clubMetaById[club.id];
                const color = club.color ?? meta?.color ?? "bg-stone-100";
                const Icon = meta?.icon ?? null;
                return (
                <CardHover key={club.id} className="p-4 flex items-center gap-4">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${color} border-2 border-stone-200`}>
                    {Icon ? <Icon className="w-6 h-6 text-stone-800" /> : null}
                  </div>
                  <div className="flex-1">
                    <h4 className="font-bold text-lg">{club.name}</h4>
                    <p className="text-sm text-stone-500">{club.members ?? 0} members</p>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-xl">#{index + 1}</div>
                    <div className="text-xs font-semibold text-stone-500">{club.points ?? 0} pts</div>
                  </div>
                </CardHover>
              );
              })}
            </div>
          </FadeIn>

          <FadeIn delay={0.2}>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold flex items-center gap-2">
                <Calendar className="w-6 h-6 text-blue-500" /> Upcoming Events
              </h2>
              <Link to="/app/events" className="text-sm font-semibold text-stone-500 hover:text-stone-900 flex items-center gap-1">
                See all <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="space-y-4">
              {upcomingEvents.map((event) => {
                const club = clubs.find((c) => c.id === event.clubId || c.docId === event.clubId);
                const meta = club ? clubMetaById[club.id] : undefined;
                const color = meta?.color ?? club?.color ?? "bg-stone-100";
                return (
                  <CardHover key={event.id} className="p-4 flex items-center gap-4">
                    <div className="w-14 h-14 rounded-xl bg-stone-100 border-2 border-stone-200 flex flex-col items-center justify-center text-stone-800">
                      <span className="text-xs font-bold uppercase">{format(event.date as Date, 'MMM')}</span>
                      <span className="text-xl font-black leading-none">{format(event.date as Date, 'd')}</span>
                    </div>
                    <div className="flex-1">
                      <h4 className="font-bold text-lg">{event.title}</h4>
                      <p className="text-sm font-medium text-stone-500">
                        {club?.name ?? event.clubId} • {event.location ?? ''}
                      </p>
                    </div>
                  </CardHover>
                );
              })}
            </div>
          </FadeIn>
        </div>

        {/* Recent Showcases */}
        <FadeIn delay={0.3}>
          <h2 className="text-2xl font-bold mb-6">Recent Showcases</h2>
          <div className="grid md:grid-cols-3 gap-6">
            {SHOWCASES.map((showcase) => {
              const club = clubs.find((c) => c.id === showcase.clubId);
              return (
                <CardHover key={showcase.id} className="group relative aspect-square">
                  <img src={showcase.image} alt={showcase.title} className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent p-6 flex flex-col justify-end opacity-0 group-hover:opacity-100 transition-opacity">
                    <h4 className="text-white font-bold text-xl mb-1">{showcase.title}</h4>
                    <p className="text-stone-300 text-sm font-medium mb-3">{club?.name}</p>
                    <div className="flex items-center gap-2 text-white/80 text-sm font-semibold">
                      <Heart className="w-4 h-4 fill-current" /> {showcase.likes}
                    </div>
                  </div>
                </CardHover>
              );
            })}
          </div>
        </FadeIn>
      </div>
    </PageTransition>
  );
}
