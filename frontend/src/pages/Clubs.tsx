import { useEffect, useMemo, useState } from "react";
import { PageTransition, FadeIn, CardHover } from "@/components/ui/motion";
import { CLUBS } from "@/lib/data";
import { Users, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { useTenant } from "@/tenancy/TenantContext";
import { useUserProfile } from "@/auth/useUserProfile";
import { fetchTenantClubs, type TenantClub } from "@/api/tenantData";

export function Clubs() {
  const tenant = useTenant();
  const user = useUserProfile();
  const [clubs, setClubs] = useState<TenantClub[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function run() {
      if (tenant.status !== "ready") return;
      if (user.status !== "ready") {
        setLoading(false);
        setError(user.status === "unauthenticated" ? "Please sign in to view clubs." : "Your user profile is missing. Ask an admin to set your role.");
        return;
      }
      setLoading(true);
      setError(null);
      try {
        const list = await fetchTenantClubs(tenant.tenant.id);
        if (!cancelled) setClubs(list);
      } catch (e) {
        if (!cancelled) setError("Failed to load clubs. Check permissions and tenant setup.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    run();
    return () => {
      cancelled = true;
    };
  }, [tenant.status, tenant.status === "ready" ? tenant.tenant.id : "", user.status]);

  const clubMetaById = useMemo(() => {
    const map: Record<string, (typeof CLUBS)[number]> = {};
    for (const c of CLUBS) map[c.id] = c;
    return map;
  }, []);

  return (
    <PageTransition>
      <div className="space-y-8">
        <header>
          <h1 className="text-4xl font-extrabold tracking-tight mb-2">School Clubs</h1>
          <p className="text-stone-500 text-lg">Discover your passion and join a community.</p>
        </header>

        {loading && <div className="text-stone-600">Loading clubs…</div>}
        {!loading && error && (
          <div className="bg-red-50 border-2 border-red-200 text-red-700 rounded-xl p-4">{error}</div>
        )}

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {!loading &&
            clubs.map((club, i) => {
              const meta = clubMetaById[club.id];
              const color = club.color ?? meta?.color ?? "bg-stone-100";
              const Icon = meta?.icon ?? null;
              return (
                <FadeIn key={club.id} delay={i * 0.05}>
                  <Link to={`/clubs/${club.id}`} className="block h-full">
                    <CardHover className="h-full flex flex-col p-6">
                  <div className="flex justify-between items-start mb-6">
                    <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${color} border-2 border-stone-200`}>
                      {Icon ? <Icon className="w-7 h-7 text-stone-800" /> : null}
                    </div>
                    <div className="flex items-center gap-1 bg-stone-100 px-3 py-1 rounded-full border border-stone-200">
                      <Users className="w-4 h-4 text-stone-500" />
                      <span className="text-sm font-bold text-stone-700">{club.members ?? 0}</span>
                    </div>
                  </div>
                  
                  <h3 className="text-2xl font-bold mb-2">{club.name}</h3>
                  <p className="text-stone-600 mb-6 flex-1">{club.description ?? ""}</p>
                  
                  <div className="flex items-center justify-between pt-4 border-t-2 border-stone-100 mt-auto">
                    <div className="font-semibold text-stone-500">
                      <span className="text-stone-900 font-bold">{club.points ?? 0}</span> pts
                    </div>
                    <div className="w-8 h-8 rounded-full bg-stone-100 flex items-center justify-center group-hover:bg-stone-900 group-hover:text-white transition-colors">
                      <ArrowRight className="w-4 h-4" />
                    </div>
                  </div>
                    </CardHover>
                  </Link>
                </FadeIn>
              );
            })}
        </div>
      </div>
    </PageTransition>
  );
}
