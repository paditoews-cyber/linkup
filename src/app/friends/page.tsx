'use client';
import { useState } from 'react';
import Link from 'next/link';
import { startOfDay, isToday, format } from 'date-fns';
import { de } from 'date-fns/locale';
import AppShell from '@/components/AppShell';
import UserAvatar from '@/components/UserAvatar';
import { useAuth } from '@/context/AuthContext';
import { useFriends } from '@/context/FriendsContext';
import { useEvents } from '@/context/EventContext';

type Tab = 'freunde' | 'aktivität';

export default function FriendsPage() {
  const { currentUser, allUsers } = useAuth();
  const { friends, incoming, sent, sendRequest, acceptRequest, declineRequest, removeFriend } = useFriends();
  const { events } = useEvents();
  const [tab, setTab] = useState<Tab>('freunde');
  const [search, setSearch] = useState('');

  const others = allUsers.filter(u => u.username !== currentUser);
  const today = startOfDay(new Date());

  const getDisplayName = (username: string) =>
    allUsers.find(u => u.username === username)?.displayName ?? username;

  const friendActivity = events
    .filter(e => {
      const friendsGoing = friends.filter(f => e.rsvps[f] === 'ja');
      return new Date(e.dateTime) >= today && friendsGoing.length > 0;
    })
    .sort((a, b) => new Date(a.dateTime).getTime() - new Date(b.dateTime).getTime());

  const q = search.trim().toLowerCase();
  const filtered = q
    ? others.filter(u =>
        u.username.toLowerCase().includes(q) ||
        u.displayName.toLowerCase().includes(q),
      )
    : others;

  const handleWhatsApp = () => {
    const url = 'https://linkup-jet.vercel.app';
    const msg = `Hey! Ich nutze LinkUp um spontane Events zu planen. Mach mit 👉 ${url}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, '_blank');
  };

  const getUserStatus = (username: string) => {
    if (friends.includes(username)) return 'friend';
    if (incoming.includes(username)) return 'incoming';
    if (sent.includes(username)) return 'sent';
    return 'none';
  };

  return (
    <AppShell>
      <div className="pt-14 px-4 pb-3 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Freunde</h1>
        <button
          onClick={handleWhatsApp}
          className="flex items-center gap-1.5 bg-[#25D366]/15 border border-[#25D366]/30 text-[#25D366] text-xs font-semibold px-3 py-2 rounded-xl hover:bg-[#25D366]/25 transition-colors"
        >
          <svg viewBox="0 0 24 24" fill="currentColor" className="w-3.5 h-3.5">
            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
          </svg>
          Einladen
        </button>
      </div>

      {/* Sub-tabs */}
      <div className="px-4 mb-4">
        <div className="flex gap-1.5 bg-[#252830] p-1 rounded-2xl">
          <button
            onClick={() => setTab('freunde')}
            className={`flex-1 py-2 rounded-xl text-sm font-semibold transition-all relative ${
              tab === 'freunde'
                ? 'bg-[#7C5CBF] text-white shadow-lg shadow-[#7C5CBF]/30'
                : 'text-white/40'
            }`}
          >
            Freunde
            {incoming.length > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full text-[10px] font-bold flex items-center justify-center text-white">
                {incoming.length}
              </span>
            )}
          </button>
          <button
            onClick={() => setTab('aktivität')}
            className={`flex-1 py-2 rounded-xl text-sm font-semibold transition-all ${
              tab === 'aktivität'
                ? 'bg-[#7C5CBF] text-white shadow-lg shadow-[#7C5CBF]/30'
                : 'text-white/40'
            }`}
          >
            Wo sind sie?
          </button>
        </div>
      </div>

      {tab === 'freunde' && (
        <div className="px-4 space-y-3">
          {/* Search */}
          <div className="relative">
            <svg viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4 text-white/30 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none">
              <path fillRule="evenodd" d="M9 3.5a5.5 5.5 0 100 11 5.5 5.5 0 000-11zM2 9a7 7 0 1112.452 4.391l3.328 3.329a.75.75 0 11-1.06 1.06l-3.329-3.328A7 7 0 012 9z" clipRule="evenodd" />
            </svg>
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Nach Name oder Benutzername suchen…"
              className="w-full bg-[#252830] rounded-xl pl-9 pr-4 py-3 text-sm text-white placeholder-white/30 outline-none focus:ring-2 focus:ring-[#7C5CBF] transition-shadow"
            />
          </div>

          {/* Incoming requests */}
          {incoming.length > 0 && !search && (
            <div>
              <p className="text-xs font-semibold text-white/40 uppercase tracking-wide px-1 mb-2">
                Anfragen ({incoming.length})
              </p>
              <div className="space-y-2">
                {incoming.map(u => (
                  <div key={u} className="bg-[#252830] rounded-2xl px-4 py-3 flex items-center gap-3">
                    <UserAvatar username={u} displayName={getDisplayName(u)} size={44} />
                    <div className="flex-1 min-w-0">
                      <p className="text-white font-semibold text-[15px]">{getDisplayName(u)}</p>
                      <p className="text-xs text-white/30 mt-0.5">@{u}</p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => acceptRequest(u)}
                        className="px-3 py-1.5 rounded-xl bg-[#7C5CBF] text-white text-xs font-semibold hover:bg-[#6B4DAE] transition-colors"
                      >
                        Annehmen
                      </button>
                      <button
                        onClick={() => declineRequest(u)}
                        className="px-3 py-1.5 rounded-xl bg-white/8 text-white/50 text-xs font-medium hover:bg-white/14 transition-colors"
                      >
                        Ablehnen
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Mutual friends */}
          {friends.length > 0 && !search && (
            <div>
              <p className="text-xs font-semibold text-white/40 uppercase tracking-wide px-1 mb-2">
                Meine Freunde ({friends.length})
              </p>
              <div className="space-y-2">
                {friends.map(u => (
                  <div key={u} className="bg-[#252830] rounded-2xl px-4 py-3 flex items-center gap-3">
                    <UserAvatar username={u} displayName={getDisplayName(u)} size={44} />
                    <div className="flex-1 min-w-0">
                      <p className="text-white font-semibold text-[15px]">{getDisplayName(u)}</p>
                      <p className="text-xs text-white/30 mt-0.5">@{u}</p>
                    </div>
                    <button
                      onClick={() => removeFriend(u)}
                      className="px-3 py-1.5 rounded-xl bg-white/6 text-white/30 text-xs font-medium hover:bg-red-500/15 hover:text-red-400 transition-colors"
                    >
                      Entfernen
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Search results / all users */}
          {(search || friends.length === 0 && incoming.length === 0) && (
            <div>
              {search && (
                <p className="text-xs font-semibold text-white/40 uppercase tracking-wide px-1 mb-2">
                  Suchergebnisse
                </p>
              )}
              {!search && (
                <p className="text-xs font-semibold text-white/40 uppercase tracking-wide px-1 mb-2">
                  Alle Nutzer ({others.length})
                </p>
              )}
              {filtered.length === 0 ? (
                <p className="text-center text-white/30 text-sm py-8">Niemanden gefunden</p>
              ) : (
                <div className="space-y-2">
                  {filtered.map(({ username: u, displayName: dn }) => {
                    const status = getUserStatus(u);
                    return (
                      <div key={u} className="bg-[#252830] rounded-2xl px-4 py-3 flex items-center gap-3">
                        <UserAvatar username={u} displayName={dn} size={44} />
                        <div className="flex-1 min-w-0">
                          <p className="text-white font-semibold text-[15px]">{dn}</p>
                          <p className="text-xs mt-0.5 text-white/30">@{u}</p>
                        </div>
                        {status === 'none' && (
                          <button
                            onClick={() => sendRequest(u)}
                            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/7 text-white/55 text-sm font-medium hover:bg-white/12 transition-all"
                          >
                            <svg viewBox="0 0 16 16" fill="currentColor" className="w-3.5 h-3.5">
                              <path d="M8.75 3.75a.75.75 0 00-1.5 0v3.5h-3.5a.75.75 0 000 1.5h3.5v3.5a.75.75 0 001.5 0v-3.5h3.5a.75.75 0 000-1.5h-3.5v-3.5z" />
                            </svg>
                            Hinzufügen
                          </button>
                        )}
                        {status === 'sent' && (
                          <span className="px-3.5 py-2 rounded-xl bg-white/5 text-white/30 text-sm font-medium">
                            Angefragt
                          </span>
                        )}
                        {status === 'incoming' && (
                          <button
                            onClick={() => acceptRequest(u)}
                            className="px-3.5 py-2 rounded-xl bg-[#7C5CBF]/20 border border-[#7C5CBF]/50 text-[#a07de0] text-sm font-medium hover:bg-[#7C5CBF]/30 transition-colors"
                          >
                            Annehmen
                          </button>
                        )}
                        {status === 'friend' && (
                          <span className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#7C5CBF]/20 border border-[#7C5CBF] text-[#a07de0] text-sm font-medium">
                            <svg viewBox="0 0 16 16" fill="currentColor" className="w-3.5 h-3.5">
                              <path fillRule="evenodd" d="M12.416 3.376a.75.75 0 01.208 1.04l-5 7.5a.75.75 0 01-1.154.114l-3-3a.75.75 0 011.06-1.06l2.353 2.353 4.493-6.74a.75.75 0 011.04-.207z" clipRule="evenodd" />
                            </svg>
                            Befreundet
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {!search && (friends.length > 0 || incoming.length > 0) && (
            <button
              onClick={() => setSearch(' ')}
              className="w-full py-3 rounded-xl bg-white/5 text-white/30 text-sm hover:bg-white/8 transition-colors"
            >
              Alle {others.length} Nutzer anzeigen
            </button>
          )}
        </div>
      )}

      {tab === 'aktivität' && (
        <div className="px-4 space-y-2">
          {friendActivity.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-24 text-white/25 text-center px-8">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className="w-14 h-14 mb-4">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" />
              </svg>
              <p className="text-base">Keine Aktivität</p>
              <p className="text-xs mt-1 text-white/20">Wenn Freunde Events zusagen erscheinen sie hier</p>
            </div>
          ) : (
            friendActivity.map(e => {
              const friendsGoing = friends.filter(f => e.rsvps[f] === 'ja');
              const eventDate = new Date(e.dateTime);
              const dateStr = isToday(eventDate)
                ? `Heute · ${format(eventDate, 'HH:mm', { locale: de })}`
                : format(eventDate, 'EEE dd.MM. · HH:mm', { locale: de });
              return (
                <Link key={e.id} href={`/event/${e.id}`}>
                  <div className="bg-[#252830] rounded-2xl p-4 active:opacity-80 transition-opacity">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <p className="text-white font-semibold text-[15px] truncate">{e.title}</p>
                        <p className="text-white/40 text-xs mt-0.5">{dateStr} · {e.location}</p>
                      </div>
                      <svg viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4 text-white/20 shrink-0 mt-0.5">
                        <path fillRule="evenodd" d="M7.21 14.77a.75.75 0 01.02-1.06L11.168 10 7.23 6.29a.75.75 0 111.04-1.08l4.5 4.25a.75.75 0 010 1.08l-4.5 4.25a.75.75 0 01-1.06-.02z" clipRule="evenodd" />
                      </svg>
                    </div>
                    <div className="flex items-center gap-2 mt-3 flex-wrap">
                      {friendsGoing.map(f => (
                        <div key={f} className="flex items-center gap-1.5 bg-white/5 rounded-full pl-0.5 pr-2.5 py-0.5">
                          <UserAvatar username={f} displayName={getDisplayName(f)} size={18} />
                          <span className="text-white/65 text-xs">{getDisplayName(f)}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </Link>
              );
            })
          )}
        </div>
      )}
    </AppShell>
  );
}
