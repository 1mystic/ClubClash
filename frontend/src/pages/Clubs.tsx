import { PageTransition, FadeIn, CardHover } from "@/components/ui/motion";
import { CLUBS } from "@/lib/data";
import { Users, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

export function Clubs() {
  return (
    <PageTransition>
      <div className="space-y-8">
        <header>
          <h1 className="text-4xl font-extrabold tracking-tight mb-2">School Clubs</h1>
          <p className="text-stone-500 text-lg">Discover your passion and join a community.</p>
        </header>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {CLUBS.map((club, i) => (
            <FadeIn key={club.id} delay={i * 0.05}>
              <Link to={`/clubs/${club.id}`} className="block h-full">
                <CardHover className="h-full flex flex-col p-6">
                  <div className="flex justify-between items-start mb-6">
                    <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${club.color} border-2 border-stone-200`}>
                      <club.icon className="w-7 h-7 text-stone-800" />
                    </div>
                    <div className="flex items-center gap-1 bg-stone-100 px-3 py-1 rounded-full border border-stone-200">
                      <Users className="w-4 h-4 text-stone-500" />
                      <span className="text-sm font-bold text-stone-700">{club.members}</span>
                    </div>
                  </div>
                  
                  <h3 className="text-2xl font-bold mb-2">{club.name}</h3>
                  <p className="text-stone-600 mb-6 flex-1">{club.description}</p>
                  
                  <div className="flex items-center justify-between pt-4 border-t-2 border-stone-100 mt-auto">
                    <div className="font-semibold text-stone-500">
                      <span className="text-stone-900 font-bold">{club.points}</span> pts
                    </div>
                    <div className="w-8 h-8 rounded-full bg-stone-100 flex items-center justify-center group-hover:bg-stone-900 group-hover:text-white transition-colors">
                      <ArrowRight className="w-4 h-4" />
                    </div>
                  </div>
                </CardHover>
              </Link>
            </FadeIn>
          ))}
        </div>
      </div>
    </PageTransition>
  );
}
