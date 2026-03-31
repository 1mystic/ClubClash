import { PageTransition, FadeIn, CardHover } from "@/components/ui/motion";
import { CLUBS, EVENTS, SHOWCASES } from "@/lib/data";
import { Trophy, ArrowRight, Heart, Calendar } from "lucide-react";
import { Link } from "react-router-dom";
import { format } from "date-fns";

export function Home() {
  const topClubs = [...CLUBS].sort((a, b) => b.points - a.points).slice(0, 3);
  const upcomingEvents = [...EVENTS].sort((a, b) => a.date.getTime() - b.date.getTime()).slice(0, 3);

  return (
    <PageTransition>
      <div className="space-y-12">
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
              <Link to="/clubs" className="px-6 py-3 bg-stone-900 text-white rounded-xl font-semibold border-2 border-transparent hover:bg-stone-800 transition-colors">
                Explore Clubs
              </Link>
              <Link to="/leaderboard" className="px-6 py-3 bg-white text-stone-900 rounded-xl font-semibold border-2 border-stone-200 shadow-[2px_2px_0px_0px_rgba(231,229,228,1)] hover:bg-stone-50 transition-colors">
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
              <Link to="/leaderboard" className="text-sm font-semibold text-stone-500 hover:text-stone-900 flex items-center gap-1">
                See all <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="space-y-4">
              {topClubs.map((club, index) => (
                <CardHover key={club.id} className="p-4 flex items-center gap-4">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${club.color} border-2 border-stone-200`}>
                    <club.icon className="w-6 h-6 text-stone-800" />
                  </div>
                  <div className="flex-1">
                    <h4 className="font-bold text-lg">{club.name}</h4>
                    <p className="text-sm text-stone-500">{club.members} members</p>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-xl">#{index + 1}</div>
                    <div className="text-xs font-semibold text-stone-500">{club.points} pts</div>
                  </div>
                </CardHover>
              ))}
            </div>
          </FadeIn>

          <FadeIn delay={0.2}>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold flex items-center gap-2">
                <Calendar className="w-6 h-6 text-blue-500" /> Upcoming Events
              </h2>
              <Link to="/events" className="text-sm font-semibold text-stone-500 hover:text-stone-900 flex items-center gap-1">
                See all <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="space-y-4">
              {upcomingEvents.map((event) => {
                const club = CLUBS.find(c => c.id === event.clubId);
                return (
                  <CardHover key={event.id} className="p-4 flex items-center gap-4">
                    <div className="w-14 h-14 rounded-xl bg-stone-100 border-2 border-stone-200 flex flex-col items-center justify-center text-stone-800">
                      <span className="text-xs font-bold uppercase">{format(event.date, 'MMM')}</span>
                      <span className="text-xl font-black leading-none">{format(event.date, 'd')}</span>
                    </div>
                    <div className="flex-1">
                      <h4 className="font-bold text-lg">{event.title}</h4>
                      <p className="text-sm font-medium text-stone-500">{club?.name} • {event.location}</p>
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
              const club = CLUBS.find(c => c.id === showcase.clubId);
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
