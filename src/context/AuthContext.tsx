'use client';
import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { USERS, ALL_USERS } from '@/types';

interface AuthCtx {
  currentUser: string | null;
  initialized: boolean;
  allUsers: string[];
  login: (username: string, password: string) => boolean;
  logout: () => void;
}

const Ctx = createContext<AuthCtx | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [currentUser, setCurrentUser] = useState<string | null>(null);
  const [initialized, setInitialized] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem('linkup_user');
    if (stored && USERS[stored]) setCurrentUser(stored);
    setInitialized(true);
  }, []);

  const login = (username: string, password: string): boolean => {
    if (USERS[username] === password) {
      setCurrentUser(username);
      localStorage.setItem('linkup_user', username);
      return true;
    }
    return false;
  };

  const logout = () => {
    setCurrentUser(null);
    localStorage.removeItem('linkup_user');
  };

  return (
    <Ctx.Provider value={{ currentUser, initialized, allUsers: ALL_USERS, login, logout }}>
      {children}
    </Ctx.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useAuth outside AuthProvider');
  return ctx;
}
