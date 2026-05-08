'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import AppShell from '@/components/AppShell';
import EventCard from '@/components/EventCard';
import ConfirmModal from '@/components/ConfirmModal';
import { useAuth } from '@/context/AuthContext';
import { useEvents } from '@/context/EventContext';

export default function MyEventsPage() {
  const { currentUser } = useAuth();
  const { eventsCreatedBy, deleteEvent } = useEvents();
  const router = useRouter();
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const myEvents = eventsCreatedBy(currentUser!).sort(
    (a, b) => new Date(a.dateTime).getTime() - new Date(b.dateTime).getTime(),
  );

  return (
    <AppShell>
      <div className="pt-14 px-4 pb-3">
        <h1 className="text-2xl font-bold">Meine Events</h1>
      </div>

      {myEvents.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-28 text-white/25 px-8 text-center">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className="w-16 h-16 mb-4">
            <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
          </svg>
          <p className="text-lg mb-6">Noch keine Events erstellt</p>
          <button
            onClick={() => router.push('/create-event')}
            className="bg-[#7C5CBF] text-white px-6 py-3 rounded-xl font-semibold"
          >
            Erstes Event erstellen
          </button>
        </div>
      ) : (
        myEvents.map(e => (
          <EventCard
            key={e.id}
            event={e}
            currentUser={currentUser!}
            onEdit={() => router.push(`/edit-event/${e.id}`)}
            onDelete={() => setDeleteId(e.id)}
          />
        ))
      )}

      <button
        onClick={() => router.push('/create-event')}
        className="fixed bottom-[88px] right-4 bg-[#7C5CBF] text-white px-5 py-3.5 rounded-2xl font-semibold shadow-xl shadow-[#7C5CBF]/30 flex items-center gap-2 active:scale-95 transition-transform z-40"
      >
        <svg viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5">
          <path d="M10.75 4.75a.75.75 0 00-1.5 0v4.5h-4.5a.75.75 0 000 1.5h4.5v4.5a.75.75 0 001.5 0v-4.5h4.5a.75.75 0 000-1.5h-4.5v-4.5z" />
        </svg>
        Event erstellen
      </button>

      {deleteId && (
        <ConfirmModal
          title="Event löschen?"
          message="Diese Aktion kann nicht rückgängig gemacht werden."
          onConfirm={() => { deleteEvent(deleteId); setDeleteId(null); }}
          onCancel={() => setDeleteId(null)}
        />
      )}
    </AppShell>
  );
}
