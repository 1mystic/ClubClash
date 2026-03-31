import { PageTransition, FadeIn, CardHover } from "@/components/ui/motion";
import { EVENTS, CLUBS } from "@/lib/data";
import { Calendar, Clock, MapPin } from "lucide-react";
import { format } from "date-fns";

export function Events() {
  const sortedEvents = [...EVENTS].sort((a, b) => a.date.getTime() - b.date.getTime());

  return (
    <PageTransition>
      <div className="space-y-8 max-w-5xl mx-auto">
        <header className="mb-12">
          <h1 className="text-4xl font-extrabold tracking-tight mb-4">Upcoming Events</h1>
          <p className="text-xl text-stone-600">Don't miss out on what's happening around campus.</p>
        </header>

        <div className="grid gap-6">
          {sortedEvents.map((event, index) => {
            const club = CLUBS.find(c => c.id === event.clubId);
            return (
              <FadeIn key={event.id} delay={index * 0.1}>
                <CardHover className="flex flex-col md:flex-row gap-6 p-6">
                  {/* Date Block */}
                  <div className="w-full md:w-32 h-32 rounded-2xl bg-stone-100 border-2 border-stone-200 flex flex-col items-center justify-center text-stone-800 shrink-0">
                    <span className="text-sm font-bold uppercase tracking-widest text-stone-500">{format(event.date, 'MMM')}</span>
                    <span className="text-5xl font-black leading-none my-1">{format(event.date, 'd')}</span>
                    <span className="text-sm font-semibold">{format(event.date, 'EEEE')}</span>
                  </div>

                  {/* Event Details */}
                  <div className="flex-1 flex flex-col justify-center">
                    <div className="flex items-center gap-2 mb-2">
                      <span className={`px-3 py-1 rounded-full text-xs font-bold border-2 border-stone-200 ${club?.color}`}>
                        {event.type}
                      </span>
                      <span className="text-stone-500 font-semibold text-sm">{club?.name}</span>
                    </div>
                    
                    <h2 className="text-2xl font-bold mb-4">{event.title}</h2>
                    
                    <div className="flex flex-wrap gap-4 text-sm font-medium text-stone-600">
                      <div className="flex items-center gap-1.5">
                        <Clock className="w-4 h-4" />
                        {format(event.date, 'h:mm a')}
                      </div>
                      <div className="flex items-center gap-1.5">
                        <MapPin className="w-4 h-4" />
                        {event.location}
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
        </div>
      </div>
    </PageTransition>
  );
}
