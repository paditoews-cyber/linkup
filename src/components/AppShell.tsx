'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { usePush } from '@/hooks/usePush';
import BottomNav from './BottomNav';

export default function AppShell({ children }: { children: React.ReactNode }) {
  const { currentUser, initialized } = useAuth();
  const router = useRouter();
  usePush(currentUser);

  useEffect(() => {
    if (initialized && !currentUser) {
      router.replace('/login');
    }
  }, [initialized, currentUser, router]);

  if (!initialized) {
    return (
      <div className="min-h-screen bg-[#1a1d24] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-[#7C5CBF] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!currentUser) return null;

  return (
    <div className="min-h-screen bg-[#1a1d24] text-white">
      <div className="bg-[#7C5CBF]/10 border-b border-[#7C5CBF]/20 px-4 py-1.5 text-center">
        <p className="text-[11px] text-[#a07de0]/80 font-medium">
          🔒 Geschlossene LinkUp Beta · Nur für Testnutzer
        </p>
      </div>
      <div className="pb-nav">{children}</div>
      <BottomNav />
    </div>
  );
}
