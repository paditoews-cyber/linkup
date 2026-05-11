'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';

export default function RegisterPage() {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { register, currentUser, initialized } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (initialized && currentUser) router.replace('/feed');
  }, [initialized, currentUser, router]);

  const handleRegister = async () => {
    setError('');
    if (!firstName || !lastName || !username || !email || !password || !confirm) {
      setError('Bitte alle Felder ausfüllen');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Ungültige E-Mail-Adresse');
      return;
    }
    if (password !== confirm) {
      setError('Passwörter stimmen nicht überein');
      return;
    }
    setLoading(true);
    const result = await register(username.trim(), password, email.trim().toLowerCase(), firstName.trim(), lastName.trim());
    setLoading(false);
    if (typeof result === 'string') {
      setError(result);
    } else {
      router.replace(`/verify-pending?email=${encodeURIComponent(email.trim().toLowerCase())}`);
    }
  };

  const EyeIcon = ({ open }: { open: boolean }) => open ? (
    <svg viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5">
      <path d="M10 12.5a2.5 2.5 0 100-5 2.5 2.5 0 000 5z" />
      <path fillRule="evenodd" d="M.664 10.59a1.651 1.651 0 010-1.186A10.004 10.004 0 0110 3c4.257 0 7.893 2.66 9.336 6.41.147.381.146.804 0 1.186A10.004 10.004 0 0110 17c-4.257 0-7.893-2.66-9.336-6.41zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clipRule="evenodd" />
    </svg>
  ) : (
    <svg viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5">
      <path fillRule="evenodd" d="M3.28 2.22a.75.75 0 00-1.06 1.06l14.5 14.5a.75.75 0 101.06-1.06l-1.745-1.745a10.029 10.029 0 003.3-4.38 1.651 1.651 0 000-1.185A10.004 10.004 0 009.999 3a9.956 9.956 0 00-4.744 1.194L3.28 2.22zM7.752 6.69l1.092 1.092a2.5 2.5 0 013.374 3.373l1.091 1.092a4 4 0 00-5.557-5.557z" clipRule="evenodd" />
      <path d="M10.748 13.93l2.523 2.524a10.065 10.065 0 01-7.4-.952l1.524-1.525a2.5 2.5 0 003.353-2.047zM14.584 11.37l1.744 1.745a10.024 10.024 0 001.668-3.115 1.651 1.651 0 000-1.185A10.004 10.004 0 0014 5.12l-1.334 1.333A4 4 0 0114.584 11.37z" />
    </svg>
  );

  const inputCls = 'w-full bg-[#252830] rounded-xl px-4 py-3.5 text-white placeholder-white/30 outline-none focus:ring-2 focus:ring-[#7C5CBF] transition-shadow';

  return (
    <div className="min-h-screen bg-[#1a1d24] flex items-center justify-center px-6 py-10">
      <div className="w-full max-w-sm space-y-6">
        {/* Logo */}
        <div className="text-center space-y-3">
          <div className="w-16 h-16 bg-[#7C5CBF] rounded-2xl flex items-center justify-center mx-auto shadow-lg shadow-[#7C5CBF]/30">
            <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth={2} className="w-8 h-8">
              <path strokeLinecap="round" strokeLinejoin="round" d="M13.19 8.688a4.5 4.5 0 011.242 7.244l-4.5 4.5a4.5 4.5 0 01-6.364-6.364l1.757-1.757m13.35-.622l1.757-1.757a4.5 4.5 0 00-6.364-6.364l-4.5 4.5a4.5 4.5 0 001.242 7.244" />
            </svg>
          </div>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">LinkUp</h1>
            <p className="text-white/45 mt-1 text-sm">Konto erstellen</p>
          </div>
          <div className="inline-flex items-center gap-1.5 bg-[#7C5CBF]/15 border border-[#7C5CBF]/30 rounded-full px-3.5 py-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-[#7C5CBF] animate-pulse" />
            <p className="text-[#a07de0] text-xs font-medium">Geschlossene Beta · Nur für Testnutzer</p>
          </div>
        </div>

        <div className="space-y-2.5">
          {/* Name row */}
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="Vorname"
              value={firstName}
              autoComplete="given-name"
              onChange={e => { setFirstName(e.target.value); setError(''); }}
              onKeyDown={e => e.key === 'Enter' && handleRegister()}
              className={inputCls}
            />
            <input
              type="text"
              placeholder="Nachname"
              value={lastName}
              autoComplete="family-name"
              onChange={e => { setLastName(e.target.value); setError(''); }}
              onKeyDown={e => e.key === 'Enter' && handleRegister()}
              className={inputCls}
            />
          </div>

          <input
            type="text"
            placeholder="Benutzername"
            value={username}
            autoComplete="username"
            onChange={e => { setUsername(e.target.value); setError(''); }}
            onKeyDown={e => e.key === 'Enter' && handleRegister()}
            className={inputCls}
          />
          <input
            type="email"
            placeholder="E-Mail-Adresse"
            value={email}
            autoComplete="email"
            onChange={e => { setEmail(e.target.value); setError(''); }}
            onKeyDown={e => e.key === 'Enter' && handleRegister()}
            className={inputCls}
          />

          <div className="relative">
            <input
              type={showPw ? 'text' : 'password'}
              placeholder="Passwort (min. 6 Zeichen)"
              value={password}
              autoComplete="new-password"
              onChange={e => { setPassword(e.target.value); setError(''); }}
              onKeyDown={e => e.key === 'Enter' && handleRegister()}
              className={`${inputCls} pr-12`}
            />
            <button
              type="button"
              onClick={() => setShowPw(p => !p)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-white/35 hover:text-white/70 transition-colors"
            >
              <EyeIcon open={showPw} />
            </button>
          </div>

          <input
            type={showPw ? 'text' : 'password'}
            placeholder="Passwort bestätigen"
            value={confirm}
            autoComplete="new-password"
            onChange={e => { setConfirm(e.target.value); setError(''); }}
            onKeyDown={e => e.key === 'Enter' && handleRegister()}
            className={inputCls}
          />

          {error && (
            <div className="bg-red-500/12 border border-red-500/25 rounded-xl px-4 py-3 text-red-400 text-sm text-center">
              {error}
            </div>
          )}

          <button
            onClick={handleRegister}
            disabled={loading}
            className="w-full bg-[#7C5CBF] hover:bg-[#6B4DAE] active:bg-[#5E42A0] text-white font-semibold py-3.5 rounded-xl transition-colors shadow-lg shadow-[#7C5CBF]/20 disabled:opacity-60"
          >
            {loading ? 'Wird erstellt…' : 'Konto erstellen'}
          </button>
        </div>

        <p className="text-center text-white/35 text-sm">
          Bereits registriert?{' '}
          <Link href="/login" className="text-[#7C5CBF] font-medium">Anmelden</Link>
        </p>
      </div>
    </div>
  );
}
