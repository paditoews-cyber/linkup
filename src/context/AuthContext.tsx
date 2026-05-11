'use client';
import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

export interface UserInfo {
  username: string;
  displayName: string;
}

interface AuthCtx {
  currentUser: string | null;
  currentDisplayName: string | null;
  initialized: boolean;
  allUsers: UserInfo[];
  login: (usernameOrEmail: string, password: string) => Promise<string | null>;
  register: (username: string, password: string, email: string, firstName?: string, lastName?: string) => Promise<string | null>;
  logout: () => Promise<void>;
  refreshUsers: () => Promise<void>;
}

const Ctx = createContext<AuthCtx | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [currentUser, setCurrentUser] = useState<string | null>(null);
  const [currentDisplayName, setCurrentDisplayName] = useState<string | null>(null);
  const [initialized, setInitialized] = useState(false);
  const [allUsers, setAllUsers] = useState<UserInfo[]>([]);

  useEffect(() => {
    Promise.all([
      fetch('/api/auth/me').then(r => r.json()),
      fetch('/api/users').then(r => r.json()),
    ])
      .then(([me, users]) => {
        setCurrentUser(me.username ?? null);
        setCurrentDisplayName(me.displayName ?? null);
        setAllUsers(Array.isArray(users) ? users : []);
      })
      .catch(() => {})
      .finally(() => setInitialized(true));
  }, []);

  const refreshUsers = async () => {
    const users = await fetch('/api/users').then(r => r.json());
    if (Array.isArray(users)) setAllUsers(users);
  };

  const login = async (usernameOrEmail: string, password: string): Promise<string | null> => {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: usernameOrEmail, password }),
    });
    const data = await res.json();
    if (!res.ok) return data.error ?? 'Fehler';
    setCurrentUser(data.username);
    setCurrentDisplayName(data.displayName ?? data.username);
    await refreshUsers();
    return null;
  };

  const register = async (
    username: string,
    password: string,
    email: string,
    firstName?: string,
    lastName?: string,
  ): Promise<string | null> => {
    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password, email, firstName, lastName }),
    });
    const data = await res.json();
    if (!res.ok) return data.error ?? 'Fehler';
    setCurrentUser(data.username);
    setCurrentDisplayName(data.displayName ?? data.username);
    await refreshUsers();
    return null;
  };

  const logout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    setCurrentUser(null);
    setCurrentDisplayName(null);
  };

  return (
    <Ctx.Provider value={{ currentUser, currentDisplayName, initialized, allUsers, login, register, logout, refreshUsers }}>
      {children}
    </Ctx.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useAuth outside AuthProvider');
  return ctx;
}
