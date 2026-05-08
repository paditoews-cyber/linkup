'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';
import AppShell from '@/components/AppShell';
import UserAvatar from '@/components/UserAvatar';
import { useAuth } from '@/context/AuthContext';
import { useEvents } from '@/context/EventContext';
import { enablePush } from '@/hooks/usePush';

export default function ProfilePage() {
  const { currentUser, logout } = useAuth();
  const { eventsRsvpdJa } = useEvents();
  const router = useRouter();
  const [testMsg, setTestMsg] = useState('');

  const rsvpd = eventsRsvpdJa(currentUser!).sort(
    (a, b) => new Date(a.dateTime).getTime() - new Date(b.dateTime).getTime(),
  );

  const handleLogout = () => {
    logout();
    router.replace('/login');
  };

  return (
    <AppShell>
      <div className="pt-14 px-4 pb-3 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Profil</h1>
        <button
          onClick={handleLogout}
          className="flex items-center gap-1.5 text-red-400 text-sm font-medium hover:text-red-300 transition-colors"
        >
          <svg viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
            <path fillRule="evenodd" d="M3 4.25A2.25 2.25 0 015.25 2h5.5A2.25 2.25 0 0113 4.25v2a.75.75 0 01-1.5 0v-2a.75.75 0 00-.75-.75h-5.5a.75.75 0 00-.75.75v11.5c0 .414.336.75.75.75h5.5a.75.75 0 00.75-.75v-2a.75.75 0 011.5 0v2A2.25 2.25 0 0110.75 18h-5.5A2.25 2.25 0 013 15.75V4.25z" clipRule="evenodd" />
            <path fillRule="evenodd" d="M6 10a.75.75 0 01.75-.75h9.546l-1.048-.943a.75.75 0 111.004-1.114l2.5 2.25a.75.75 0 010 1.114l-2.5 2.25a.75.75 0 11-1.004-1.114l1.048-.943H6.75A.75.75 0 016 10z" clipRule="evenodd" />
          </svg>
          Logout
        </button>
      </div>

      {/* Profile card */}
      <div className="mx-4 bg-[#252830] rounded-2xl p-6 flex flex-col items-center gap-3">
        <UserAvatar username={currentUser!} size={80} />
        <div className="text-center">
          <h2 className="text-xl font-bold">{currentUser}</h2>
          <span className="inline-block mt-1.5 bg-[#7C5CBF]/20 text-[#a07de0] text-xs font-medium px-3 py-1 rounded-full">
            {rsvpd.length} {rsvpd.length === 1 ? 'Zusage' : 'Zusagen'}
          </span>
        </div>
      </div>

      {/* Notifications */}
      <div className="mx-4 mt-3 bg-[#252830] rounded-2xl p-5 space-y-2">
        <p className="text-xs font-semibold text-white/40 uppercase tracking-wide mb-3">Benachrichtigungen</p>

        <button
          onClick={async () => {
            setTestMsg('1/3 Berechtigung prüfen...');
            const perm = Notification.permission;
            setTestMsg(`1/3 Berechtigung: ${perm}`);
            await new Promise(r => setTimeout(r, 600));
            setTestMsg('2/3 Subscription erstellen...');
            const result = await enablePush(currentUser!);
            if (result === 'ok') {
              setTestMsg('✅ Gespeichert! Jetzt Test senden.');
            } else {
              setTestMsg(`❌ ${result}`);
            }
          }}
          className="w-full py-3 rounded-xl bg-[#7C5CBF]/20 border border-[#7C5CBF]/40 text-[#a07de0] text-sm font-medium hover:bg-[#7C5CBF]/30 transition-colors"
        >
          Notifications aktivieren
        </button>

        <button
          onClick={async () => {
            setTestMsg('Sende...');
            const res = await fetch('/api/push/test', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ username: currentUser }),
            });
            const data = await res.json();
            setTestMsg(data.ok ? '✅ Gesendet – schau aufs Handy!' : `❌ ${data.error}`);
          }}
          className="w-full py-3 rounded-xl bg-white/5 border border-white/10 text-white/50 text-sm font-medium hover:bg-white/10 transition-colors"
        >
          Test-Notification senden
        </button>

        {testMsg && <p className="pt-1 text-xs text-white/50 text-center">{testMsg}</p>}
      </div>

      {/* RSVPs */}
      <div className="px-4 mt-6">
        <h2 className="text-base font-bold text-white/80 mb-3">Meine Zusagen</h2>

        {rsvpd.length === 0 ? (
          <div className="bg-[#252830] rounded-2xl p-6 text-center text-white/30">
            Noch keine Zusagen
          </div>
        ) : (
          <div className="space-y-2">
            {rsvpd.map(event => (
              <button
                key={event.id}
                onClick={() => router.push(`/event/${event.id}`)}
                className="w-full bg-[#252830] rounded-xl px-4 py-3.5 flex items-center gap-3 hover:bg-[#2e3240] transition-colors text-left"
              >
                <svg viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5 text-green-400 shrink-0">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.857-9.809a.75.75 0 00-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 10-1.06 1.061l2.5 2.5a.75.75 0 001.137-.089l4-5.5z" clipRule="evenodd" />
                </svg>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-white text-sm truncate">{event.title}</p>
                  <p className="text-white/40 text-xs mt-0.5">
                    {format(new Date(event.dateTime), 'EEE, dd.MM. – HH:mm', { locale: de })}
                  </p>
                </div>
                <svg viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4 text-white/20 shrink-0">
                  <path fillRule="evenodd" d="M7.21 14.77a.75.75 0 01.02-1.06L11.168 10 7.23 6.29a.75.75 0 111.04-1.08l4.5 4.25a.75.75 0 010 1.08l-4.5 4.25a.75.75 0 01-1.06-.02z" clipRule="evenodd" />
                </svg>
              </button>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
