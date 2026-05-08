'use client';
import { useState } from 'react';
import AppShell from '@/components/AppShell';
import UserAvatar from '@/components/UserAvatar';
import { useAuth } from '@/context/AuthContext';

const STATUS_MAP: Record<string, 'online' | 'away' | 'offline'> = {};
const STATUSES: Array<'online' | 'away' | 'offline'> = ['online', 'online', 'away', 'offline'];

function getStatus(username: string): 'online' | 'away' | 'offline' {
  if (!STATUS_MAP[username]) {
    const h = username.split('').reduce((s, c) => s + c.charCodeAt(0), 0);
    STATUS_MAP[username] = STATUSES[h % STATUSES.length];
  }
  return STATUS_MAP[username];
}

const STATUS_COLOR = { online: '#4ade80', away: '#fbbf24', offline: '#6b7280' };
const STATUS_LABEL = { online: 'Online', away: 'Beschäftigt', offline: 'Offline' };

export default function FriendsPage() {
  const { currentUser, allUsers } = useAuth();
  const [added, setAdded] = useState<Set<string>>(new Set());

  const others = allUsers.filter(u => u !== currentUser);

  const toggle = (u: string) =>
    setAdded(prev => {
      const next = new Set(prev);
      next.has(u) ? next.delete(u) : next.add(u);
      return next;
    });

  return (
    <AppShell>
      <div className="pt-14 px-4 pb-3">
        <h1 className="text-2xl font-bold">Freunde</h1>
        <p className="text-white/40 text-sm mt-0.5">{others.length} Personen</p>
      </div>

      <div className="px-4 space-y-2">
        {others.map(username => {
          const status = getStatus(username);
          const isAdded = added.has(username);

          return (
            <div
              key={username}
              className="bg-[#252830] rounded-2xl px-4 py-3.5 flex items-center gap-3"
            >
              <div className="relative">
                <UserAvatar username={username} size={48} />
                <span
                  className="absolute bottom-0.5 right-0.5 w-3 h-3 rounded-full border-2 border-[#252830]"
                  style={{ backgroundColor: STATUS_COLOR[status] }}
                />
              </div>

              <div className="flex-1 min-w-0">
                <p className="text-white font-semibold text-[15px]">{username}</p>
                <p className="text-xs mt-0.5" style={{ color: STATUS_COLOR[status] }}>
                  {STATUS_LABEL[status]}
                </p>
              </div>

              <button
                onClick={() => toggle(username)}
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-medium transition-all ${
                  isAdded
                    ? 'bg-[#7C5CBF]/20 border border-[#7C5CBF] text-[#a07de0]'
                    : 'bg-white/7 text-white/55 hover:bg-white/12'
                }`}
              >
                {isAdded ? (
                  <>
                    <svg viewBox="0 0 16 16" fill="currentColor" className="w-3.5 h-3.5">
                      <path fillRule="evenodd" d="M12.416 3.376a.75.75 0 01.208 1.04l-5 7.5a.75.75 0 01-1.154.114l-3-3a.75.75 0 011.06-1.06l2.353 2.353 4.493-6.74a.75.75 0 011.04-.207z" clipRule="evenodd" />
                    </svg>
                    Hinzugefügt
                  </>
                ) : (
                  <>
                    <svg viewBox="0 0 16 16" fill="currentColor" className="w-3.5 h-3.5">
                      <path d="M8.75 3.75a.75.75 0 00-1.5 0v3.5h-3.5a.75.75 0 000 1.5h3.5v3.5a.75.75 0 001.5 0v-3.5h3.5a.75.75 0 000-1.5h-3.5v-3.5z" />
                    </svg>
                    Hinzufügen
                  </>
                )}
              </button>
            </div>
          );
        })}
      </div>
    </AppShell>
  );
}
