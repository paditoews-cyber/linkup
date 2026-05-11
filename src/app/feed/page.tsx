'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  isToday, isFriday, isSaturday, isSunday,
  startOfDay, differenceInCalendarDays, format,
} from 'date-fns';
import { de } from 'date-fns/locale';
import AppShell from '@/components/AppShell';
import EventCard from '@/components/EventCard';
import { useAuth } from '@/context/AuthContext';
import { useEvents } from '@/context/EventContext';
import { useFriends } from '@/context/FriendsContext';
import { Event, getEventMode } from '@/types';

type Tab = 'heute' | 'wochenende' | 'alle';

function dayLabel(date: Date): string {
  const diff = differenceInCalendarDays(startOfDay(date), startOfDay(new Date()));
  if (diff === 0) return 'Heute';
  if (diff <= 6) return format(date, 'EEEE', { locale: de }); // Montag … Sonntag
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

export default function FeedPage() {
  const { currentUser } = useAuth();
  const { events, loading } = useEvents();
  const { friends } = useFriends();
  const router = useRouter();
  const [tab, setTab] = useState<Tab>('heute');

  const now = new Date();
  const todayStart = startOfDay(now);

  const upcoming = [...events]
    .filter(e => new Date(e.dateTime) >= todayStart)
    .filter(e => {
      const m = getEventMode(e);
      if (m === 'öffentlich') return false; // öffentlich → Entdecken only
      if (e.creatorUsername === currentUser) return true;
      if (m === 'privat') return e.invitedUsers.includes(currentUser!);
      if (m === 'offen') {
        if (e.invitedUsers.includes(currentUser!)) return true;
        return !!(e.friendsInviteFriends && e.invitedUsers.some(u => friends.includes(u)));
      }
      return false;
    })
    .sort((a, b) => new Date(a.dateTime).getTime() - new Date(b.dateTime).getTime());

  const filtered: Event[] = tab === 'heute'
    ? upcoming.filter(e => isToday(new Date(e.dateTime)))
    : tab === 'wochenende'
    ? upcoming.filter(e => {
        const d = new Date(e.dateTime);
        return isFriday(d) || isSaturday(d) || isSunday(d);
      })
    : upcoming;

  const groups = groupByDay(filtered);

  const TABS: { key: Tab; label: string }[] = [
    { key: 'heute', label: 'Heute' },
    { key: 'wochenende', label: 'Wochenende' },
    { key: 'alle', label: 'Alle' },
  ];

  return (
    <AppShell>
      {/* Header */}
      <div className="pt-14 px-4 pb-3 flex items-center justify-between">
        <h1 className="text-2xl font-bold tracking-tight">LinkUp</h1>
        <div className="w-2 h-2 bg-[#7C5CBF] rounded-full" />
      </div>

      {/* Tabs */}
      <div className="px-4 mb-2">
        <div className="flex gap-2 bg-[#252830] p-1 rounded-2xl">
          {TABS.map(t => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`flex-1 py-2 rounded-xl text-sm font-semibold transition-all ${
                tab === t.key
                  ? 'bg-[#7C5CBF] text-white shadow-lg shadow-[#7C5CBF]/30'
                  : 'text-white/40 hover:text-white/70'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      {loading ? (
        <div className="flex justify-center py-28">
          <div className="w-8 h-8 border-2 border-[#7C5CBF] border-t-transparent rounded-full animate-spin" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-28 text-white/25 px-8 text-center">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className="w-16 h-16 mb-4">
            <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5" />
          </svg>
          <p className="text-lg">
            {tab === 'heute' ? 'Heute keine Events' : tab === 'wochenende' ? 'Kein Event dieses Wochenende' : 'Noch keine Events'}
          </p>
        </div>
      ) : (
        <div className="pb-2">
          {groups.map(({ label, events }) => (
            <div key={label}>
              {/* Day banner */}
              <div className="px-4 pt-4 pb-1 flex items-center gap-3">
                <span className={`text-xs font-bold uppercase tracking-widest ${label === 'Heute' ? 'text-[#7C5CBF]' : 'text-white/30'}`}>
                  {label}
                </span>
                <div className="flex-1 h-px bg-white/6" />
              </div>
              {events.map(e => (
                <EventCard key={e.id} event={e} currentUser={currentUser!} />
              ))}
            </div>
          ))}
        </div>
      )}

      {/* FAB */}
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
