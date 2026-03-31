import { useParams, Link } from "react-router-dom";
import { PageTransition, FadeIn, CardHover } from "@/components/ui/motion";
import { CLUBS, EVENTS, SHOWCASES } from "@/lib/data";
import { ArrowLeft, Trophy, Users, Calendar, Heart } from "lucide-react";
import { format } from "date-fns";

export function ClubDetail() {
  const { id } = useParams();
  const club = CLUBS.find(c => c.id === id);

  if (!club) {
    return (
      <div className="flex flex-col items-center justify-center h-full">
        <h1 className="text-4xl font-bold mb-4">Club not found</h1>
        <Link to="/clubs" className="text-blue-500 hover:underline">Go back to clubs</Link>
      </div>
    );
  }

  const clubEvents = EVENTS.filter(e => e.clubId === club.id);
  const clubShowcases = SHOWCASES.filter(s => s.clubId === club.id);

  return (
    <PageTransition>
      <div className="space-y-12">
        <Link to="/clubs" className="inline-flex items-center gap-2 text-stone-500 hover:text-stone-900 font-medium mb-4">
          <ArrowLeft className="w-4 h-4" /> Back to Clubs
        </Link>

        {/* Header */}
        <header className="flex flex-col md:flex-row gap-8 items-start">
          <div className={`w-32 h-32 rounded-3xl flex items-center justify-center ${club.color} border-4 border-stone-200 shadow-[8px_8px_0px_0px_rgba(231,229,228,1)] shrink-0`}>
            <club.icon className="w-16 h-16 text-stone-800" />
          </div>
          <div className="flex-1">
            <h1 className="text-5xl font-extrabold tracking-tight mb-4">{club.name}</h1>
            <p className="text-xl text-stone-600 max-w-2xl leading-relaxed mb-6">{club.description}</p>
            
            <div className="flex flex-wrap gap-4">
              <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-xl border-2 border-stone-200 shadow-[2px_2px_0px_0px_rgba(231,229,228,1)]">
                <Trophy className="w-5 h-5 text-yellow-500" />
                <span className="font-bold">{club.points} Points</span>
              </div>
              <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-xl border-2 border-stone-200 shadow-[2px_2px_0px_0px_rgba(231,229,228,1)]">
                <Users className="w-5 h-5 text-blue-500" />
                <span className="font-bold">{club.members} Members</span>
              </div>
            </div>
          </div>
        </header>

        <div className="grid md:grid-cols-2 gap-12">
          {/* Left Column */}
          <div className="space-y-12">
            <FadeIn delay={0.1}>
              <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
                <Trophy className="w-6 h-6 text-yellow-500" /> Recent Achievements
              </h2>
              <div className="space-y-4">
                {club.achievements.map((achievement, i) => (
                  <CardHover key={i} className="p-4 flex items-center gap-4">
                    <div className="w-10 h-10 rounded-full bg-yellow-100 flex items-center justify-center">
                      <Trophy className="w-5 h-5 text-yellow-600" />
                    </div>
                    <p className="font-bold text-lg">{achievement}</p>
                  </CardHover>
                ))}
              </div>
            </FadeIn>

            <FadeIn delay={0.2}>
              <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
                <Calendar className="w-6 h-6 text-blue-500" /> Upcoming Events
              </h2>
              {clubEvents.length > 0 ? (
                <div className="space-y-4">
                  {clubEvents.map(event => (
                    <CardHover key={event.id} className="p-4 flex items-center gap-4">
                      <div className="w-14 h-14 rounded-xl bg-stone-100 border-2 border-stone-200 flex flex-col items-center justify-center text-stone-800">
                        <span className="text-xs font-bold uppercase">{format(event.date, 'MMM')}</span>
                        <span className="text-xl font-black leading-none">{format(event.date, 'd')}</span>
                      </div>
                      <div className="flex-1">
                        <h4 className="font-bold text-lg">{event.title}</h4>
                        <p className="text-sm font-medium text-stone-500">{event.location} • {event.type}</p>
                      </div>
                    </CardHover>
                  ))}
                </div>
              ) : (
                <p className="text-stone-500 italic">No upcoming events scheduled.</p>
              )}
            </FadeIn>
          </div>

          {/* Right Column */}
          <div className="space-y-6">
            <FadeIn delay={0.3}>
              <h2 className="text-2xl font-bold mb-6">Showcase Gallery</h2>
              {clubShowcases.length > 0 ? (
                <div className="grid gap-6">
                  {clubShowcases.map(showcase => (
                    <CardHover key={showcase.id} className="group relative aspect-video">
                      <img src={showcase.image} alt={showcase.title} className="w-full h-full object-cover" />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent p-6 flex flex-col justify-end opacity-0 group-hover:opacity-100 transition-opacity">
                        <h4 className="text-white font-bold text-xl mb-1">{showcase.title}</h4>
                        <div className="flex items-center gap-2 text-white/80 text-sm font-semibold">
                          <Heart className="w-4 h-4 fill-current" /> {showcase.likes}
                        </div>
                      </div>
                    </CardHover>
                  ))}
                </div>
              ) : (
                <p className="text-stone-500 italic">No showcases yet.</p>
              )}
            </FadeIn>
          </div>
        </div>
      </div>
    </PageTransition>
  );
}
