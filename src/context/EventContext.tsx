'use client';
import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { Event, EventStatus, RsvpStatus } from '@/types';

interface EventCtx {
  events: Event[];
  loading: boolean;
  reload: () => void;
  createEvent: (data: Omit<Event, 'id' | 'rsvps'>) => Promise<string>;
  updateEvent: (event: Event) => Promise<void>;
  deleteEvent: (id: string) => Promise<void>;
  setRsvp: (eventId: string, username: string, status: RsvpStatus) => Promise<void>;
  inviteFriends: (eventId: string, invitedBy: string, usernames: string[]) => Promise<number>;
  findById: (id: string) => Event | undefined;
  eventsCreatedBy: (username: string) => Event[];
  eventsRsvpdJa: (username: string) => Event[];
}

const Ctx = createContext<EventCtx | null>(null);

export function EventProvider({ children }: { children: ReactNode }) {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);

  const reload = useCallback(() => {
    setLoading(true);
    fetch('/api/events')
      .then(r => r.json())
      .then(data => { setEvents(data); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  useEffect(() => { reload(); }, [reload]);

  useEffect(() => {
    const id = setInterval(reload, 10000);
    return () => clearInterval(id);
  }, [reload]);

  const createEvent = async (data: Omit<Event, 'id' | 'rsvps'>): Promise<string> => {
    const res = await fetch('/api/events', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    const event: Event = await res.json();
    setEvents(prev => [...prev, event]);

    if (data.invitedUsers.length > 0) {
      fetch('/api/push/notify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          usernames: data.invitedUsers,
          title: `📅 ${data.creatorUsername} lädt dich ein`,
          body: data.title,
          url: `/event/${event.id}`,
        }),
      }).catch(() => {});
    }

    return event.id;
  };

  const updateEvent = async (updated: Event) => {
    const old = events.find(e => e.id === updated.id);
    setEvents(prev => prev.map(e => e.id === updated.id ? updated : e));
    await fetch(`/api/events/${updated.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updated),
    });
    if (old?.status === 'geplant' && updated.status === 'fest' && updated.invitedUsers.length > 0) {
      fetch('/api/push/notify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          usernames: updated.invitedUsers,
          title: `🎉 ${updated.title} findet statt!`,
          body: 'Das Event ist jetzt bestätigt.',
          url: `/event/${updated.id}`,
        }),
      }).catch(() => {});
    }
  };

  const deleteEvent = async (id: string) => {
    setEvents(prev => prev.filter(e => e.id !== id));
    await fetch(`/api/events/${id}`, { method: 'DELETE' });
  };

  const setRsvp = async (eventId: string, username: string, status: RsvpStatus) => {
    const event = events.find(e => e.id === eventId);
    const newRsvps = { ...(event?.rsvps ?? {}), [username]: status };
    const jaCount = Object.values(newRsvps).filter(v => v === 'ja').length;
    const autoFest = !!(
      event?.festThreshold && event.festThreshold > 0 &&
      jaCount >= event.festThreshold &&
      event.status === 'geplant'
    );

    setEvents(prev =>
      prev.map(e =>
        e.id === eventId
          ? { ...e, rsvps: newRsvps, ...(autoFest ? { status: 'fest' as EventStatus } : {}) }
          : e,
      ),
    );

    await fetch(`/api/events/${eventId}/rsvp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, status }),
    });

    if (autoFest && event && event.invitedUsers.length > 0) {
      fetch('/api/push/notify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          usernames: event.invitedUsers,
          title: `🎉 ${event.title} findet statt!`,
          body: 'Genug Zusagen – das Event ist bestätigt!',
          url: `/event/${eventId}`,
        }),
      }).catch(() => {});
    }

    if (event && status === 'ja' && event.creatorUsername !== username) {
      fetch('/api/push/notify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          usernames: [event.creatorUsername],
          title: `✅ ${username} hat zugesagt`,
          body: event.title,
          url: `/event/${eventId}`,
        }),
      }).catch(() => {});
    }
  };

  const inviteFriends = async (eventId: string, invitedBy: string, usernames: string[]): Promise<number> => {
    const res = await fetch(`/api/events/${eventId}/invite`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ invitedBy, usernames }),
    });
    const data = await res.json();
    if (data.addedCount > 0) {
      setEvents(prev => prev.map(e =>
        e.id === eventId
          ? { ...e, invitedUsers: [...e.invitedUsers, ...usernames.filter(u => !e.invitedUsers.includes(u))] }
          : e,
      ));
      if (usernames.length > 0) {
        const event = events.find(e => e.id === eventId);
        if (event) {
          fetch('/api/push/notify', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              usernames,
              title: `📅 ${invitedBy} lädt dich ein`,
              body: event.title,
              url: `/event/${eventId}`,
            }),
          }).catch(() => {});
        }
      }
    }
    return data.addedCount ?? 0;
  };

  const findById = (id: string) => events.find(e => e.id === id);
  const eventsCreatedBy = (u: string) => events.filter(e => e.creatorUsername === u);
  const eventsRsvpdJa = (u: string) => events.filter(e => e.rsvps[u] === 'ja');

  return (
    <Ctx.Provider value={{
      events, loading, reload,
      createEvent, updateEvent, deleteEvent,
      setRsvp, inviteFriends, findById, eventsCreatedBy, eventsRsvpdJa,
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
