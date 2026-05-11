'use client';
import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

interface AuthCtx {
  currentUser: string | null;
  initialized: boolean;
  allUsers: string[];
  login: (usernameOrEmail: string, password: string) => Promise<string | null>;
  register: (username: string, password: string, email: string) => Promise<string | null>;
  logout: () => Promise<void>;
  refreshUsers: () => Promise<void>;
}

const Ctx = createContext<AuthCtx | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [currentUser, setCurrentUser] = useState<string | null>(null);
  const [initialized, setInitialized] = useState(false);
  const [allUsers, setAllUsers] = useState<string[]>([]);

  useEffect(() => {
    Promise.all([
      fetch('/api/auth/me').then(r => r.json()),
      fetch('/api/users').then(r => r.json()),
    ])
      .then(([me, users]) => {
        setCurrentUser(me.username ?? null);
        setAllUsers(Array.isArray(users) ? users : []);
      })
      .catch(() => {})
      .finally(() => setInitialized(true));
  }, []);

  const refreshUsers = async () => {
    const users = await fetch('/api/users').then(r => r.json());
    if (Array.isArray(users)) setAllUsers(users);
  };

  const login = async (username: string, password: string): Promise<string | null> => {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
    });
    const data = await res.json();
    if (!res.ok) return data.error ?? 'Fehler';
    setCurrentUser(data.username);
    await refreshUsers();
    return null;
  };

  const register = async (username: string, password: string, email: string): Promise<string | null> => {
    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password, email }),
    });
    const data = await res.json();
    if (!res.ok) return data.error ?? 'Fehler';
    setCurrentUser(data.username);
    await refreshUsers();
    return null;
  };

  const logout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    setCurrentUser(null);
  };

  return (
    <Ctx.Provider value={{ currentUser, initialized, allUsers, login, register, logout, refreshUsers }}>
      {children}
    </Ctx.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useAuth outside AuthProvider');
  return ctx;
}
