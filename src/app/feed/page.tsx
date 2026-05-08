'use client';
import { useRouter } from 'next/navigation';
import AppShell from '@/components/AppShell';
import EventCard from '@/components/EventCard';
import { useAuth } from '@/context/AuthContext';
import { useEvents } from '@/context/EventContext';

export default function FeedPage() {
  const { currentUser } = useAuth();
  const { events, loading } = useEvents();
  const router = useRouter();

  const sorted = [...events].sort(
    (a, b) => new Date(a.dateTime).getTime() - new Date(b.dateTime).getTime(),
  );

  return (
    <AppShell>
      <div className="pt-14 px-4 pb-3 flex items-center justify-between">
        <h1 className="text-2xl font-bold tracking-tight">LinkUp</h1>
        <div className="w-2 h-2 bg-[#7C5CBF] rounded-full" />
      </div>

      {loading ? (
        <div className="flex justify-center py-28">
          <div className="w-8 h-8 border-2 border-[#7C5CBF] border-t-transparent rounded-full animate-spin" />
        </div>
      ) : sorted.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-28 text-white/25">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className="w-16 h-16 mb-4">
            <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5" />
          </svg>
          <p className="text-lg">Noch keine Events</p>
        </div>
      ) : (
        sorted.map(e => (
          <EventCard key={e.id} event={e} currentUser={currentUser!} />
        ))
      )}

      {/* FAB */}
      <button
        onClick={() => router.push('/create-event')}
        className="fixed bottom-[88px] right-4 bg-[#7C5CBF] text-white px-5 py-3.5 rounded-2xl font-semibold shadow-xl shadow-[#7C5CBF]/30 flex items-center gap-2 active:scale-95 transition-transform z-40"
      >
        <svg viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5">
          <path d="M10.75 4.75a.75.75 0 00-1.5 0v4.5h-4.5a.75.75 0 000 1.5h4.5v4.5a.75.75 0 001.5 0v-4.5h4.5a.75.75 0 000-1.5h-4.5v-4.5z" />
        </svg>
        Event erstellen
      </button>
    </AppShell>
  );
}
