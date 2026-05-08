'use client';
import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { v4 as uuid } from 'uuid';
import { Event, RsvpStatus } from '@/types';
import { generateSeedEvents } from '@/lib/seed';

interface EventCtx {
  events: Event[];
  createEvent: (data: Omit<Event, 'id' | 'rsvps'>) => string;
  updateEvent: (event: Event) => void;
  deleteEvent: (id: string) => void;
  setRsvp: (eventId: string, username: string, status: RsvpStatus) => void;
  findById: (id: string) => Event | undefined;
  eventsCreatedBy: (username: string) => Event[];
  eventsRsvpdJa: (username: string) => Event[];
}

const Ctx = createContext<EventCtx | null>(null);
const KEY = 'linkup_events';

export function EventProvider({ children }: { children: ReactNode }) {
  const [events, setEvents] = useState<Event[]>([]);

  useEffect(() => {
    const raw = localStorage.getItem(KEY);
    setEvents(raw ? JSON.parse(raw) : generateSeedEvents());
  }, []);

  const persist = (next: Event[]) => {
    setEvents(next);
    localStorage.setItem(KEY, JSON.stringify(next));
  };

  const createEvent = (data: Omit<Event, 'id' | 'rsvps'>): string => {
    const id = uuid();
    persist([...events, { ...data, id, rsvps: {} }]);

    if (data.invitedUsers.length > 0) {
      fetch('/api/push/notify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          usernames: data.invitedUsers,
          title: `📅 ${data.creatorUsername} lädt dich ein`,
          body: data.title,
          url: `/event/${id}`,
        }),
      }).catch(() => {});
    }

    return id;
  };

  const updateEvent = (updated: Event) =>
    persist(events.map(e => (e.id === updated.id ? updated : e)));

  const deleteEvent = (id: string) =>
    persist(events.filter(e => e.id !== id));

  const setRsvp = (eventId: string, username: string, status: RsvpStatus) =>
    persist(
      events.map(e =>
        e.id === eventId
          ? { ...e, rsvps: { ...e.rsvps, [username]: status } }
          : e,
      ),
    );

  const findById = (id: string) => events.find(e => e.id === id);
  const eventsCreatedBy = (u: string) => events.filter(e => e.creatorUsername === u);
  const eventsRsvpdJa = (u: string) => events.filter(e => e.rsvps[u] === 'ja');

  return (
    <Ctx.Provider value={{
      events, createEvent, updateEvent, deleteEvent,
      setRsvp, findById, eventsCreatedBy, eventsRsvpdJa,
    }}>
      {children}
    </Ctx.Provider>
  );
}

export function useEvents() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useEvents outside EventProvider');
  return ctx;
}
