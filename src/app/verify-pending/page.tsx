'use client';
import { useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { Suspense } from 'react';

function VerifyPendingContent() {
  const params = useSearchParams();
  const email = params.get('email') ?? '';
  const router = useRouter();
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const resend = async () => {
    setLoading(true);
    await fetch('/api/auth/resend-verification', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email }),
    });
    setLoading(false);
    setSent(true);
  };

  return (
    <div className="min-h-screen bg-[#1a1d24] flex items-center justify-center px-6">
      <div className="w-full max-w-sm text-center space-y-6">
        <div className="w-20 h-20 bg-[#7C5CBF]/20 rounded-3xl flex items-center justify-center mx-auto">
          <svg viewBox="0 0 24 24" fill="none" stroke="#7C5CBF" strokeWidth={1.5} className="w-10 h-10">
            <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" />
          </svg>
        </div>

        <div>
          <h1 className="text-2xl font-bold">E-Mail bestätigen</h1>
          <p className="text-white/50 mt-2 text-sm leading-relaxed">
            Wir haben einen Bestätigungslink an<br />
            <span className="text-white/80 font-medium">{email}</span><br />
            gesendet. Bitte klicke auf den Link.
          </p>
        </div>

        <div className="space-y-3">
          {sent ? (
            <p className="text-emerald-400 text-sm">✅ E-Mail erneut gesendet</p>
          ) : (
            <button
              onClick={resend}
              disabled={loading}
              className="w-full py-3 rounded-xl bg-[#7C5CBF]/20 border border-[#7C5CBF]/40 text-[#a07de0] text-sm font-medium hover:bg-[#7C5CBF]/30 transition-colors disabled:opacity-50"
            >
              {loading ? 'Wird gesendet…' : 'E-Mail erneut senden'}
            </button>
          )}
          <button
            onClick={() => router.replace('/login')}
            className="w-full py-3 rounded-xl bg-white/5 text-white/40 text-sm font-medium hover:bg-white/8 transition-colors"
          >
            Zurück zum Login
          </button>
        </div>

        <p className="text-white/25 text-xs">Kein E-Mail? Bitte auch Spam-Ordner prüfen.</p>
      </div>
    </div>
  );
}

export default function VerifyPendingPage() {
  return (
    <Suspense>
      <VerifyPendingContent />
    </Suspense>
  );
}
