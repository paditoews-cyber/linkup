'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';
import AppShell from '@/components/AppShell';
import UserAvatar from '@/components/UserAvatar';
import ConfirmModal from '@/components/ConfirmModal';
import { useAuth } from '@/context/AuthContext';
import { useEvents } from '@/context/EventContext';
import { useFriends } from '@/context/FriendsContext';
import { RsvpStatus, CATEGORIES, getEventMode } from '@/types';

export default function EventDetailPage({ params }: { params: { id: string } }) {
  const { currentUser } = useAuth();
  const { findById, setRsvp, deleteEvent, inviteFriends } = useEvents();
  const { friends } = useFriends();
  const router = useRouter();
  const [showDelete, setShowDelete] = useState(false);
  const [inviting, setInviting] = useState<string[]>([]);
  const [inviteMsg, setInviteMsg] = useState('');

  const event = findById(params.id);

  if (!event) {
    return (
      <AppShell>
        <div className="flex flex-col items-center justify-center py-28 text-white/30 text-center px-8">
          <p className="text-lg mb-4">Event nicht gefunden</p>
          <button onClick={() => router.replace('/feed')} className="text-[#7C5CBF] font-medium">
            Zurück zum Feed
          </button>
        </div>
      </AppShell>
    );
  }

  const isCreator = event.creatorUsername === currentUser;
  const userRsvp = event.rsvps[currentUser!];
  const cat = CATEGORIES.find(c => c.label === event.category);
  const isFest = event.status === 'fest';
  const jaCount = Object.values(event.rsvps).filter(v => v === 'ja').length;
  const remainingSpots = event.maxSpots && event.maxSpots > 0 ? event.maxSpots - jaCount : null;
  const isFull = remainingSpots !== null && remainingSpots <= 0;

  const byStatus = (s: RsvpStatus) =>
    Object.entries(event.rsvps).filter(([, v]) => v === s).map(([u]) => u);
  const pending = event.invitedUsers.filter(u => !event.rsvps[u]);

  const eventMode = getEventMode(event);
  const uninvitedFriends = friends.filter(
    u => !event.invitedUsers.includes(u) && u !== event.creatorUsername,
  );
  const canInviteFriends = !isCreator && userRsvp === 'ja' &&
    eventMode === 'privat' && !!event.allowPlusOne && !isFull && uninvitedFriends.length > 0;
  const canInviteOffen = eventMode === 'offen' &&
    (isCreator || event.invitedUsers.includes(currentUser!)) &&
    uninvitedFriends.length > 0;

  const toggleInvite = (u: string) =>
    setInviting(prev =>
      prev.includes(u)
        ? prev.filter(x => x !== u)
        : prev.length >= 1 ? [u] : [...prev, u], // max 1 for plus-one
    );

  const handleInvite = async () => {
    if (!inviting.length) return;
    setInviteMsg('Lädt ein...');
    const count = await inviteFriends(event.id, currentUser!, inviting);
    setInviting([]);
    setInviteMsg(count > 0 ? `✅ ${count} Freund${count !== 1 ? 'e' : ''} eingeladen` : '❌ Fehler');
    setTimeout(() => setInviteMsg(''), 3000);
  };

  return (
    <AppShell>
      {/* Header */}
      <div className="pt-14 px-4 pb-3 flex items-center gap-3">
        <button onClick={() => router.back()} className="text-white/60 hover:text-white transition-colors">
          <svg viewBox="0 0 20 20" fill="currentColor" className="w-6 h-6">
            <path fillRule="evenodd" d="M17 10a.75.75 0 01-.75.75H5.612l4.158 3.96a.75.75 0 11-1.04 1.08l-5.5-5.25a.75.75 0 010-1.08l5.5-5.25a.75.75 0 111.04 1.08L5.612 9.25H16.25A.75.75 0 0117 10z" clipRule="evenodd" />
          </svg>
        </button>
        <h1 className="text-lg font-bold flex-1 truncate">{event.title}</h1>
        {isCreator && (
          <div className="flex gap-1">
            <button
              onClick={() => router.push(`/edit-event/${event.id}`)}
              className="p-2 text-white/45 hover:text-white transition-colors rounded-xl"
            >
              <svg viewBox="0 0 18 18" fill="currentColor" className="w-[18px] h-[18px]">
                <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
              </svg>
            </button>
            <button
              onClick={() => setShowDelete(true)}
              className="p-2 text-red-400/60 hover:text-red-400 transition-colors rounded-xl"
            >
              <svg viewBox="0 0 20 20" fill="currentColor" className="w-[18px] h-[18px]">
                <path fillRule="evenodd" d="M8.75 1A2.75 2.75 0 006 3.75v.443c-.795.077-1.584.176-2.365.298a.75.75 0 10.23 1.482l.149-.022.841 10.518A2.75 2.75 0 007.596 19h4.807a2.75 2.75 0 002.742-2.53l.841-10.52.149.023a.75.75 0 00.23-1.482A41.03 41.03 0 0014 4.193V3.75A2.75 2.75 0 0011.25 1h-2.5zM10 4c.84 0 1.673.025 2.5.075V3.75c0-.69-.56-1.25-1.25-1.25h-2.5c-.69 0-1.25.56-1.25 1.25v.325C8.327 4.025 9.16 4 10 4zM8.58 7.72a.75.75 0 00-1.5.06l.3 7.5a.75.75 0 101.5-.06l-.3-7.5zm4.34.06a.75.75 0 10-1.5-.06l-.3 7.5a.75.75 0 101.5.06l.3-7.5z" clipRule="evenodd" />
              </svg>
            </button>
          </div>
        )}
      </div>

      <div className="px-4 space-y-3 pb-4">
        {/* Info card */}
        <div className="bg-[#252830] rounded-2xl p-5 space-y-4">
          <div className="flex items-start gap-3">
            {cat && <span className="text-3xl leading-none mt-0.5">{cat.emoji}</span>}
            <div className="flex-1 min-w-0">
              <h2 className="text-xl font-bold">{event.title}</h2>
              <div className="flex items-center gap-1.5 mt-1 flex-wrap">
                <span className="relative flex h-2 w-2">
                  <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-60 ${isFest ? 'bg-emerald-400' : 'bg-blue-400'}`} />
                  <span className={`relative inline-flex rounded-full h-2 w-2 ${isFest ? 'bg-emerald-400' : 'bg-blue-400'}`} />
                </span>
                <span className={`text-xs font-medium ${isFest ? 'text-emerald-400' : 'text-blue-400'}`}>
                  {isFest ? 'Fest' : 'Geplant'}
                </span>
                <span className="text-white/20 text-xs">·</span>
                <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${{ privat: 'bg-yellow-400', offen: 'bg-[#7C5CBF]', öffentlich: 'bg-red-500' }[eventMode]}`} />
                <span className={`text-xs font-medium ${{ privat: 'text-yellow-400', offen: 'text-[#a07de0]', öffentlich: 'text-red-400' }[eventMode]}`}>
                  {{ privat: 'Privat', offen: 'Offen', öffentlich: 'Öffentlich' }[eventMode]}
                </span>
                {cat && <span className="text-white/30 text-xs">· {cat.label}</span>}
              </div>
            </div>
          </div>
          {event.description && (
            <p className="text-white/55 text-sm leading-relaxed">{event.description}</p>
          )}
          <div className="space-y-2.5">
            <div className="flex items-start gap-2 text-sm text-white/55">
              <svg viewBox="0 0 16 16" fill="currentColor" className="w-3.5 h-3.5 shrink-0 mt-0.5 text-white/35">
                <path fillRule="evenodd" d="M4 1.75a.75.75 0 01.75.75V3h6.5V2.5a.75.75 0 011.5 0V3h.25A2.75 2.75 0 0115.75 5.75v7.5A2.75 2.75 0 0113 16H3A2.75 2.75 0 01.25 13.25v-7.5A2.75 2.25 0 013 3h.25V2.5A.75.75 0 014 1.75z" clipRule="evenodd" />
              </svg>
              {format(new Date(event.dateTime), 'EEEE, dd. MMMM yyyy – HH:mm', { locale: de })}
            </div>
            <a
              href={`https://maps.apple.com/?q=${encodeURIComponent(event.locationAddress || event.location)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-start gap-2 text-sm text-white/55 hover:text-white/80 transition-colors"
            >
              <svg viewBox="0 0 16 16" fill="currentColor" className="w-3.5 h-3.5 shrink-0 mt-0.5 text-white/35">
                <path fillRule="evenodd" d="M8 1.5a4.5 4.5 0 00-4.5 4.5c0 2.89 3.141 6.814 4.208 8.037a.386.386 0 00.584 0C9.359 12.814 12.5 8.89 12.5 6A4.5 4.5 0 008 1.5zM6.5 6a1.5 1.5 0 113 0 1.5 1.5 0 01-3 0z" clipRule="evenodd" />
              </svg>
              <span>{event.locationAddress || event.location}</span>
            </a>
            <div className="flex items-center gap-2">
              <svg viewBox="0 0 16 16" fill="currentColor" className="w-3.5 h-3.5 shrink-0 text-white/35">
                <path d="M8 8a3 3 0 100-6 3 3 0 000 6zM12.735 14c.618 0 1.093-.561.872-1.139a6.002 6.002 0 00-11.215 0c-.22.578.254 1.139.872 1.139h9.47z" />
              </svg>
              <UserAvatar username={event.creatorUsername} size={20} />
              <span className="text-white/50 text-sm">{event.creatorUsername}</span>
            </div>
            {event.maxSpots && event.maxSpots > 0 && (
              <div className="flex items-center gap-2">
                <svg viewBox="0 0 16 16" fill="currentColor" className="w-3.5 h-3.5 shrink-0 text-white/35">
                  <path d="M8 8a3 3 0 100-6 3 3 0 000 6zM2.5 14.25c0 .414.336.75.75.75h9.5a.75.75 0 000-1.5H9.62a4.5 4.5 0 00-7.12 0H3.25a.75.75 0 00-.75.75z" />
                </svg>
                <span className={`text-sm ${isFull ? 'text-red-400' : 'text-white/55'}`}>
                  {jaCount}/{event.maxSpots} Plätze
                  {isFull && ' · Ausgebucht'}
                  {!isFull && remainingSpots !== null && ` · ${remainingSpots} frei`}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* RSVP buttons */}
        {!isCreator && (
          <div className="bg-[#252830] rounded-2xl p-5">
            <p className="text-xs font-semibold text-white/40 uppercase tracking-wide mb-3">Deine Antwort</p>
            <div className="flex gap-2">
              {(['ja', 'vielleicht', 'nein'] as RsvpStatus[]).map((s, i) => {
                const blocked = s === 'ja' && isFull && userRsvp !== 'ja';
                return (
                  <button
                    key={s}
                    disabled={blocked}
                    onClick={() => !blocked && setRsvp(event.id, currentUser!, s)}
                    className={`flex-1 py-3 rounded-xl text-sm transition-all font-medium ${
                      userRsvp === s
                        ? 'bg-[#7C5CBF]/25 border border-[#7C5CBF] text-white font-semibold'
                        : blocked
                        ? 'bg-white/4 text-white/20 cursor-not-allowed'
                        : 'bg-white/6 text-white/45 hover:bg-white/10'
                    }`}
                  >
                    {blocked ? '🚫 Voll' : ['✅ Ja', '❓ Vielleicht', '❌ Nein'][i]}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Plus-One einladen (privat) */}
        {canInviteFriends && (
          <div className="bg-[#252830] rounded-2xl p-5">
            <p className="text-xs font-semibold text-white/40 uppercase tracking-wide mb-1">Einen Freund mitbringen</p>
            {remainingSpots !== null && (
              <p className="text-xs text-white/30 mb-3">
                {remainingSpots} Platz{remainingSpots !== 1 ? 'e' : ''} noch frei
              </p>
            )}
            <div className="space-y-1">
              {uninvitedFriends.map(u => (
                <button
                  key={u}
                  onClick={() => toggleInvite(u)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all border ${
                    inviting.includes(u)
                      ? 'bg-[#7C5CBF]/15 border-[#7C5CBF]/50'
                      : 'border-transparent hover:bg-white/5'
                  }`}
                >
                  <UserAvatar username={u} size={28} />
                  <span className="flex-1 text-left text-sm text-white/80">{u}</span>
                  {inviting.includes(u) && (
                    <svg viewBox="0 0 16 16" fill="currentColor" className="w-4 h-4 text-[#7C5CBF]">
                      <path fillRule="evenodd" d="M12.416 3.376a.75.75 0 01.208 1.04l-5 7.5a.75.75 0 01-1.154.114l-3-3a.75.75 0 011.06-1.06l2.353 2.353 4.493-6.74a.75.75 0 011.04-.207z" clipRule="evenodd" />
                    </svg>
                  )}
                </button>
              ))}
            </div>
            {inviting.length > 0 && (
              <button
                onClick={handleInvite}
                className="mt-3 w-full py-3 bg-[#7C5CBF] rounded-xl text-white text-sm font-semibold active:scale-[0.98] transition-transform"
              >
                {inviting.length} Freund{inviting.length !== 1 ? 'e' : ''} einladen
              </button>
            )}
            {inviteMsg && <p className="mt-2 text-xs text-center text-white/50">{inviteMsg}</p>}
          </div>
        )}

        {/* Freunde einladen (offen) */}
        {canInviteOffen && (
          <div className="bg-[#252830] rounded-2xl p-5">
            <p className="text-xs font-semibold text-white/40 uppercase tracking-wide mb-1">Freunde einladen</p>
            <p className="text-xs text-white/30 mb-3">Lade deine Freunde zu diesem Event ein</p>
            <div className="space-y-1">
              {uninvitedFriends.map(u => (
                <button
                  key={u}
                  onClick={() => setInviting(prev =>
                    prev.includes(u) ? prev.filter(x => x !== u) : [...prev, u]
                  )}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all border ${
                    inviting.includes(u)
                      ? 'bg-[#7C5CBF]/15 border-[#7C5CBF]/50'
                      : 'border-transparent hover:bg-white/5'
                  }`}
                >
                  <UserAvatar username={u} size={28} />
                  <span className="flex-1 text-left text-sm text-white/80">{u}</span>
                  {inviting.includes(u) && (
                    <svg viewBox="0 0 16 16" fill="currentColor" className="w-4 h-4 text-[#7C5CBF]">
                      <path fillRule="evenodd" d="M12.416 3.376a.75.75 0 01.208 1.04l-5 7.5a.75.75 0 01-1.154.114l-3-3a.75.75 0 011.06-1.06l2.353 2.353 4.493-6.74a.75.75 0 011.04-.207z" clipRule="evenodd" />
                    </svg>
                  )}
                </button>
              ))}
            </div>
            {inviting.length > 0 && (
              <button
                onClick={handleInvite}
                className="mt-3 w-full py-3 bg-[#7C5CBF] rounded-xl text-white text-sm font-semibold active:scale-[0.98] transition-transform"
              >
                {inviting.length} Freund{inviting.length !== 1 ? 'e' : ''} einladen
              </button>
            )}
            {inviteMsg && <p className="mt-2 text-xs text-center text-white/50">{inviteMsg}</p>}
          </div>
        )}

        {/* Attendees */}
        <div className="bg-[#252830] rounded-2xl p-5">
          <p className="text-xs font-semibold text-white/40 uppercase tracking-wide mb-4">Teilnehmer</p>
          <AvatarGroup label="✅ Zusagen" users={byStatus('ja')} />
          <AvatarGroup label="❓ Vielleicht" users={byStatus('vielleicht')} />
          <AvatarGroup label="❌ Absagen" users={byStatus('nein')} />
          <AvatarGroup label="⏳ Ausstehend" users={pending} />
        </div>
      </div>

      {showDelete && (
        <ConfirmModal
          title="Event löschen?"
          message="Diese Aktion kann nicht rückgängig gemacht werden."
          onConfirm={() => { deleteEvent(event.id); router.replace('/feed'); }}
          onCancel={() => setShowDelete(false)}
        />
      )}
    </AppShell>
  );
}

function AvatarGroup({ label, users }: { label: string; users: string[] }) {
  if (!users.length) return null;
  return (
    <div className="mb-4 last:mb-0">
      <p className="text-xs text-white/30 mb-2">{label} ({users.length})</p>
      <div className="flex flex-wrap gap-3">
        {users.map(u => (
          <div key={u} className="flex items-center gap-1.5">
            <UserAvatar username={u} size={26} />
            <span className="text-white/60 text-sm">{u}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
