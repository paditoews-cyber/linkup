'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';

export default function RootPage() {
  const { currentUser, initialized } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (initialized) {
      router.replace(currentUser ? '/feed' : '/login');
    }
  }, [initialized, currentUser, router]);

  return <div className="min-h-screen bg-[#1a1d24]" />;
}
