import { useEffect, useMemo, useState } from "react";
import { PageTransition, FadeIn } from "@/components/ui/motion";
import { CLUBS } from "@/lib/data";
import { Trophy, Medal, ArrowUpRight } from "lucide-react";
import { useTenant } from "@/tenancy/TenantContext";
import { useUserProfile } from "@/auth/useUserProfile";
import { fetchTenantClubs, type TenantClub } from "@/api/tenantData";

export function Leaderboard() {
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
        setError(user.status === "unauthenticated" ? "Please sign in to view leaderboard." : "Your user profile is missing.");
        return;
      }
      setLoading(true);
      setError(null);
      try {
        const list = await fetchTenantClubs(tenant.tenant.id);
        if (cancelled) return;
        setClubs(list);
      } catch {
        if (cancelled) return;
        setError("Failed to load leaderboard.");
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

  const sortedClubs = useMemo(() => {
    return [...clubs].sort((a, b) => (b.points ?? 0) - (a.points ?? 0));
  }, [clubs]);

  return (
    <PageTransition>
      <div className="space-y-8 max-w-4xl mx-auto">
        <header className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-school-accent-yellow border-4 border-stone-200 shadow-[4px_4px_0px_0px_rgba(231,229,228,1)] mb-6">
            <Trophy className="w-10 h-10 text-stone-800" />
          </div>
          <h1 className="text-5xl font-extrabold tracking-tight mb-4">Season 4 Leaderboard</h1>
          <p className="text-xl text-stone-600">Compete, earn points, and become the ultimate club.</p>
        </header>

        {loading && <div className="text-stone-600">Loading leaderboard…</div>}
        {!loading && error && <div className="bg-red-50 border-2 border-red-200 text-red-700 rounded-xl p-4">{error}</div>}

        {!loading && !error && (
          <div className="bg-white rounded-3xl border-2 border-stone-200 shadow-[8px_8px_0px_0px_rgba(231,229,228,1)] overflow-hidden">
            <div className="grid grid-cols-12 gap-4 p-6 border-b-2 border-stone-100 bg-stone-50 font-bold text-stone-500 uppercase tracking-wider text-sm">
              <div className="col-span-2 text-center">Rank</div>
              <div className="col-span-6">Club</div>
              <div className="col-span-4 text-right">Points</div>
            </div>

            <div className="divide-y-2 divide-stone-100">
              {sortedClubs.map((club, index) => {
                const isTop3 = index < 3;
                const meta = clubMetaById[club.id];
                return (
                  <FadeIn key={club.docId} delay={index * 0.1}>
                    <div className={`grid grid-cols-12 gap-4 p-6 items-center transition-colors hover:bg-stone-50 ${isTop3 ? "bg-yellow-50/30" : ""}`}>
                      <div className="col-span-2 flex justify-center">
                        {index === 0 ? (
                          <div className="w-10 h-10 rounded-full bg-yellow-400 border-2 border-yellow-500 flex items-center justify-center shadow-sm">
                            <Medal className="w-5 h-5 text-white" />
                          </div>
                        ) : index === 1 ? (
                          <div className="w-10 h-10 rounded-full bg-stone-300 border-2 border-stone-400 flex items-center justify-center shadow-sm">
                            <span className="font-bold text-white">2</span>
                          </div>
                        ) : index === 2 ? (
                          <div className="w-10 h-10 rounded-full bg-amber-600 border-2 border-amber-700 flex items-center justify-center shadow-sm">
                            <span className="font-bold text-white">3</span>
                          </div>
                        ) : (
                          <span className="font-bold text-stone-400 text-xl">{index + 1}</span>
                        )}
                      </div>

                      <div className="col-span-6 flex items-center gap-4">
                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${club.color ?? meta?.color ?? "bg-stone-100"} border-2 border-stone-200 shrink-0`}>
                          {meta?.icon ? <meta.icon className="w-6 h-6 text-stone-800" /> : null}
                        </div>
                        <div>
                          <h3 className="font-bold text-lg">{club.name}</h3>
                          <p className="text-sm text-stone-500">{club.members ?? 0} members</p>
                        </div>
                      </div>

                      <div className="col-span-4 text-right flex items-center justify-end gap-2">
                        <span className="text-2xl font-black">{club.points ?? 0}</span>
                        {isTop3 && <ArrowUpRight className="w-5 h-5 text-green-500" />}
                      </div>
                    </div>
                  </FadeIn>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </PageTransition>
  );
}
