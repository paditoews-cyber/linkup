'use client';
import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { useAuth } from './AuthContext';

interface FriendsCtx {
  friends: string[];
  incoming: string[];
  sent: string[];
  sendRequest: (target: string) => Promise<void>;
  acceptRequest: (target: string) => Promise<void>;
  declineRequest: (target: string) => Promise<void>;
  removeFriend: (target: string) => Promise<void>;
}

const Ctx = createContext<FriendsCtx>({
  friends: [],
  incoming: [],
  sent: [],
  sendRequest: async () => {},
  acceptRequest: async () => {},
  declineRequest: async () => {},
  removeFriend: async () => {},
});

export function FriendsProvider({ children }: { children: ReactNode }) {
  const { currentUser } = useAuth();
  const [friends, setFriends] = useState<string[]>([]);
  const [incoming, setIncoming] = useState<string[]>([]);
  const [sent, setSent] = useState<string[]>([]);

  const reload = useCallback(() => {
    if (!currentUser) { setFriends([]); setIncoming([]); setSent([]); return; }
    fetch(`/api/friends?username=${encodeURIComponent(currentUser)}`)
      .then(r => r.json())
      .then(data => {
        setFriends(data.friends ?? []);
        setIncoming(data.incoming ?? []);
        setSent(data.sent ?? []);
      })
      .catch(() => {});
  }, [currentUser]);

  useEffect(() => { reload(); }, [reload]);

  useEffect(() => {
    const id = setInterval(reload, 10000);
    return () => clearInterval(id);
  }, [reload]);

  const post = async (target: string, action: string) => {
    const res = await fetch('/api/friends', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: currentUser, targetUsername: target, action }),
    });
    const data = await res.json();
    if (data.friends) setFriends(data.friends);
    if (data.incoming) setIncoming(data.incoming);
    if (data.sent) setSent(data.sent);
  };

  const sendRequest = async (target: string) => {
    setSent(prev => prev.includes(target) ? prev : [...prev, target]);
    await post(target, 'request');
  };

  const acceptRequest = async (target: string) => {
    setIncoming(prev => prev.filter(u => u !== target));
    setFriends(prev => prev.includes(target) ? prev : [...prev, target]);
    await post(target, 'accept');
  };

  const declineRequest = async (target: string) => {
    setIncoming(prev => prev.filter(u => u !== target));
    await post(target, 'decline');
  };

  const removeFriend = async (target: string) => {
    setFriends(prev => prev.filter(f => f !== target));
    await post(target, 'remove');
  };

  return (
    <Ctx.Provider value={{ friends, incoming, sent, sendRequest, acceptRequest, declineRequest, removeFriend }}>
      {children}
    </Ctx.Provider>
  );
}

export function useFriends() {
  return useContext(Ctx);
}
