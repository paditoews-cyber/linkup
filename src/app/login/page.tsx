'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';

export default function LoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState('');
  const [unverifiedEmail, setUnverifiedEmail] = useState('');
  const [resentOk, setResentOk] = useState(false);
  const { login, currentUser, initialized } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (initialized && currentUser) router.replace('/feed');
  }, [initialized, currentUser, router]);

  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!username || !password) { setError('Bitte alle Felder ausfüllen'); return; }
    setLoading(true);
    setUnverifiedEmail('');
    setResentOk(false);
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: username.trim(), password }),
    });
    const data = await res.json();
    setLoading(false);
    if (res.ok) {
      await login(username.trim(), password);
      router.replace('/feed');
    } else if (data.unverified) {
      setUnverifiedEmail(data.email ?? '');
      setError(data.error);
    } else {
      setError(data.error ?? 'Fehler');
    }
  };

  const handleResend = async () => {
    await fetch('/api/auth/resend-verification', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: unverifiedEmail }),
    });
    setResentOk(true);
  };

  return (
    <div className="min-h-screen bg-[#1a1d24] flex items-center justify-center px-6 pt-safe">
      <div className="w-full max-w-sm space-y-8">
        {/* Logo */}
        <div className="text-center space-y-4">
          <div className="w-20 h-20 bg-[#7C5CBF] rounded-3xl flex items-center justify-center mx-auto shadow-lg shadow-[#7C5CBF]/30">
            <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth={2} className="w-10 h-10">
              <path strokeLinecap="round" strokeLinejoin="round" d="M13.19 8.688a4.5 4.5 0 011.242 7.244l-4.5 4.5a4.5 4.5 0 01-6.364-6.364l1.757-1.757m13.35-.622l1.757-1.757a4.5 4.5 0 00-6.364-6.364l-4.5 4.5a4.5 4.5 0 001.242 7.244" />
            </svg>
          </div>
          <div>
            <h1 className="text-4xl font-bold tracking-tight">LinkUp</h1>
            <p className="text-white/45 mt-1.5 text-[15px]">Plane Events mit deinen Freunden</p>
          </div>
          <div className="inline-flex items-center gap-1.5 bg-[#7C5CBF]/15 border border-[#7C5CBF]/30 rounded-full px-3.5 py-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-[#7C5CBF] animate-pulse" />
            <p className="text-[#a07de0] text-xs font-medium">Geschlossene Beta · Nur für Testnutzer</p>
          </div>
        </div>

        {/* Form */}
        <div className="space-y-3">
          <input
            type="text"
            placeholder="Benutzername oder E-Mail"
            value={username}
            autoComplete="username email"
            onChange={e => { setUsername(e.target.value); setError(''); }}
            onKeyDown={e => e.key === 'Enter' && handleLogin()}
            className="w-full bg-[#252830] rounded-xl px-4 py-3.5 text-white placeholder-white/30 outline-none focus:ring-2 focus:ring-[#7C5CBF] transition-shadow"
          />
          <div className="relative">
            <input
              type={showPw ? 'text' : 'password'}
              placeholder="Passwort"
              value={password}
              autoComplete="current-password"
              onChange={e => { setPassword(e.target.value); setError(''); }}
              onKeyDown={e => e.key === 'Enter' && handleLogin()}
              className="w-full bg-[#252830] rounded-xl px-4 py-3.5 pr-12 text-white placeholder-white/30 outline-none focus:ring-2 focus:ring-[#7C5CBF] transition-shadow"
            />
            <button
              type="button"
              onClick={() => setShowPw(p => !p)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-white/35 hover:text-white/70 transition-colors"
            >
              {showPw ? (
                <svg viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5">
                  <path d="M10 12.5a2.5 2.5 0 100-5 2.5 2.5 0 000 5z" />
                  <path fillRule="evenodd" d="M.664 10.59a1.651 1.651 0 010-1.186A10.004 10.004 0 0110 3c4.257 0 7.893 2.66 9.336 6.41.147.381.146.804 0 1.186A10.004 10.004 0 0110 17c-4.257 0-7.893-2.66-9.336-6.41zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clipRule="evenodd" />
                </svg>
              ) : (
                <svg viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5">
                  <path fillRule="evenodd" d="M3.28 2.22a.75.75 0 00-1.06 1.06l14.5 14.5a.75.75 0 101.06-1.06l-1.745-1.745a10.029 10.029 0 003.3-4.38 1.651 1.651 0 000-1.185A10.004 10.004 0 009.999 3a9.956 9.956 0 00-4.744 1.194L3.28 2.22zM7.752 6.69l1.092 1.092a2.5 2.5 0 013.374 3.373l1.091 1.092a4 4 0 00-5.557-5.557z" clipRule="evenodd" />
                  <path d="M10.748 13.93l2.523 2.524a10.065 10.065 0 01-7.4-.952l1.524-1.525a2.5 2.5 0 003.353-2.047zM14.584 11.37l1.744 1.745a10.024 10.024 0 001.668-3.115 1.651 1.651 0 000-1.185A10.004 10.004 0 0014 5.12l-1.334 1.333A4 4 0 0114.584 11.37z" />
                </svg>
              )}
            </button>
          </div>

          {error && (
            <div className="bg-red-500/12 border border-red-500/25 rounded-xl px-4 py-3 text-red-400 text-sm text-center space-y-2">
              <p>{error}</p>
              {unverifiedEmail && (
                resentOk
                  ? <p className="text-emerald-400">✅ E-Mail erneut gesendet</p>
                  : <button onClick={handleResend} className="text-[#a07de0] underline text-xs">E-Mail erneut senden</button>
              )}
            </div>
          )}

          <button
            onClick={handleLogin}
            disabled={loading}
            className="w-full bg-[#7C5CBF] hover:bg-[#6B4DAE] active:bg-[#5E42A0] text-white font-semibold py-3.5 rounded-xl transition-colors shadow-lg shadow-[#7C5CBF]/20 disabled:opacity-60"
          >
            {loading ? 'Anmelden…' : 'Anmelden'}
          </button>
        </div>

        <p className="text-center text-white/35 text-sm">
          Noch kein Konto?{' '}
          <Link href="/register" className="text-[#7C5CBF] font-medium">
            Registrieren
          </Link>
        </p>
      </div>
    </div>
  );
}
