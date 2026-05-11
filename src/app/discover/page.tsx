'use client';
import { useRouter } from 'next/navigation';
import { startOfDay, differenceInCalendarDays, format } from 'date-fns';
import { de } from 'date-fns/locale';
import AppShell from '@/components/AppShell';
import EventCard from '@/components/EventCard';
import { useAuth } from '@/context/AuthContext';
import { useEvents } from '@/context/EventContext';
import { Event, getEventMode } from '@/types';

function dayLabel(date: Date): string {
  const diff = differenceInCalendarDays(startOfDay(date), startOfDay(new Date()));
  if (diff === 0) return 'Heute';
  if (diff <= 6) return format(date, 'EEEE', { locale: de });
  return format(date, 'dd.MM.', { locale: de });
}

function groupByDay(events: Event[]): { label: string; events: Event[] }[] {
  const map = new Map<string, Event[]>();
  for (const e of events) {
    const label = dayLabel(new Date(e.dateTime));
    if (!map.has(label)) map.set(label, []);
    map.get(label)!.push(e);
  }
  return Array.from(map.entries()).map(([label, events]) => ({ label, events }));
}

export default function DiscoverPage() {
  const { currentUser } = useAuth();
  const { events, loading } = useEvents();
  const router = useRouter();

  const todayStart = startOfDay(new Date());

  const visible = [...events]
    .filter(e =>
      getEventMode(e) === 'öffentlich' &&
      e.creatorUsername !== currentUser &&
      new Date(e.dateTime) >= todayStart,
    )
    .sort((a, b) => new Date(a.dateTime).getTime() - new Date(b.dateTime).getTime());

  const groups = groupByDay(visible);

  return (
    <AppShell>
      <div className="pt-14 px-4 pb-3 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Entdecken</h1>
          <p className="text-white/35 text-xs mt-0.5">Öffentliche Events · Für alle sichtbar</p>
        </div>
        <div className="w-2 h-2 bg-[#7C5CBF] rounded-full" />
      </div>

      {loading ? (
        <div className="flex justify-center py-28">
          <div className="w-8 h-8 border-2 border-[#7C5CBF] border-t-transparent rounded-full animate-spin" />
        </div>
      ) : visible.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-28 text-white/25 px-8 text-center">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className="w-16 h-16 mb-4">
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 15.803a7.5 7.5 0 0010.607 0z" />
          </svg>
          <p className="text-lg">Keine öffentlichen Events</p>
          <p className="text-sm mt-1 text-white/20">
            Sobald Freunde öffentliche Events erstellen oder jemand zusagt, erscheinen sie hier
          </p>
        </div>
      ) : (
        <div className="pb-2">
          {groups.map(({ label, events: groupEvents }) => (
            <div key={label}>
              <div className="px-4 pt-4 pb-1 flex items-center gap-3">
                <span className={`text-xs font-bold uppercase tracking-widest ${label === 'Heute' ? 'text-[#7C5CBF]' : 'text-white/30'}`}>
                  {label}
                </span>
                <div className="flex-1 h-px bg-white/6" />
              </div>
              {groupEvents.map(e => (
                <EventCard key={e.id} event={e} currentUser={currentUser!} />
              ))}
            </div>
          ))}
        </div>
      )}

      <button
        onClick={() => router.push('/create-event')}
        className="fixed bottom-fab right-4 bg-[#7C5CBF] text-white px-5 py-3.5 rounded-2xl font-semibold shadow-xl shadow-[#7C5CBF]/30 flex items-center gap-2 active:scale-95 transition-transform z-40"
      >
        <svg viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5">
          <path d="M10.75 4.75a.75.75 0 00-1.5 0v4.5h-4.5a.75.75 0 000 1.5h4.5v4.5a.75.75 0 001.5 0v-4.5h4.5a.75.75 0 000-1.5h-4.5v-4.5z" />
        </svg>
        Event erstellen
      </button>
    </AppShell>
  );
}
