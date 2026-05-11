'use client';
import { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';
import AppShell from '@/components/AppShell';
import UserAvatar, { clearAvatarCache } from '@/components/UserAvatar';
import { useAuth } from '@/context/AuthContext';
import { useEvents } from '@/context/EventContext';
import { enablePush } from '@/hooks/usePush';

type View = 'main' | 'edit' | 'delete';

const INPUT = 'w-full bg-[#1a1d24] rounded-xl px-4 py-3 text-white text-sm placeholder-white/30 outline-none focus:ring-2 focus:ring-[#7C5CBF] transition-shadow border border-white/8 focus:border-[#7C5CBF]';

export default function ProfilePage() {
  const { currentUser, currentDisplayName, logout, refreshUsers } = useAuth();
  const { eventsRsvpdJa } = useEvents();
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [testMsg, setTestMsg] = useState('');
  const [photoKey, setPhotoKey] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [view, setView] = useState<View>('main');

  // Edit state
  const [firstName, setFirstName] = useState(() => currentDisplayName?.split(' ')[0] ?? '');
  const [lastName, setLastName] = useState(() => currentDisplayName?.split(' ').slice(1).join(' ') ?? '');
  const [editEmail, setEditEmail] = useState('');
  const [currentPw, setCurrentPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [editMsg, setEditMsg] = useState('');
  const [editLoading, setEditLoading] = useState(false);

  // Delete state
  const [deletePw, setDeletePw] = useState('');
  const [deleteMsg, setDeleteMsg] = useState('');
  const [deleteLoading, setDeleteLoading] = useState(false);

  const rsvpd = eventsRsvpdJa(currentUser!).sort(
    (a, b) => new Date(a.dateTime).getTime() - new Date(b.dateTime).getTime(),
  );

  const handleLogout = async () => {
    await logout();
    router.replace('/login');
  };

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    const reader = new FileReader();
    reader.onload = ev => {
      const imgEl = document.createElement('img');
      imgEl.onload = async () => {
        const MAX = 256;
        const scale = Math.min(MAX / imgEl.width, MAX / imgEl.height, 1);
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(imgEl.width * scale);
        canvas.height = Math.round(imgEl.height * scale);
        canvas.getContext('2d')!.drawImage(imgEl, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.82);
        await fetch('/api/avatar', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username: currentUser, image: dataUrl }),
        });
        clearAvatarCache(currentUser!);
        setPhotoKey(k => k + 1);
        setUploading(false);
      };
      imgEl.src = ev.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  const handleSaveEdit = async () => {
    setEditLoading(true);
    setEditMsg('');
    const body: Record<string, string> = { firstName, lastName };
    if (editEmail) body.email = editEmail;
    if (newPw) { body.newPassword = newPw; body.currentPassword = currentPw; }
    const res = await fetch('/api/profile', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    const data = await res.json();
    setEditLoading(false);
    if (!res.ok) { setEditMsg(data.error); return; }
    await refreshUsers();
    setEditMsg('✅ Gespeichert');
    setCurrentPw(''); setNewPw(''); setEditEmail('');
    setTimeout(() => setView('main'), 1000);
  };

  const handleDelete = async () => {
    setDeleteLoading(true);
    setDeleteMsg('');
    const res = await fetch('/api/profile', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password: deletePw }),
    });
    const data = await res.json();
    setDeleteLoading(false);
    if (!res.ok) { setDeleteMsg(data.error); return; }
    router.replace('/login');
  };

  if (view === 'edit') {
    return (
      <AppShell>
        <div className="pt-14 px-4 pb-3 flex items-center gap-3">
          <button onClick={() => setView('main')} className="text-white/60 hover:text-white transition-colors">
            <svg viewBox="0 0 20 20" fill="currentColor" className="w-6 h-6">
              <path fillRule="evenodd" d="M17 10a.75.75 0 01-.75.75H5.612l4.158 3.96a.75.75 0 11-1.04 1.08l-5.5-5.25a.75.75 0 010-1.08l5.5-5.25a.75.75 0 111.04 1.08L5.612 9.25H16.25A.75.75 0 0117 10z" clipRule="evenodd" />
            </svg>
          </button>
          <h1 className="text-lg font-bold">Profil bearbeiten</h1>
        </div>

        <div className="px-4 space-y-3 pb-8">
          <div className="bg-[#252830] rounded-2xl p-5 space-y-3">
            <p className="text-xs font-semibold text-white/40 uppercase tracking-wide">Name</p>
            <div className="flex gap-2">
              <input className={INPUT} placeholder="Vorname" value={firstName} onChange={e => setFirstName(e.target.value)} />
              <input className={INPUT} placeholder="Nachname" value={lastName} onChange={e => setLastName(e.target.value)} />
            </div>
          </div>

          <div className="bg-[#252830] rounded-2xl p-5 space-y-3">
            <p className="text-xs font-semibold text-white/40 uppercase tracking-wide">E-Mail ändern</p>
            <input className={INPUT} type="email" placeholder="Neue E-Mail-Adresse (optional)" value={editEmail} onChange={e => setEditEmail(e.target.value)} />
          </div>

          <div className="bg-[#252830] rounded-2xl p-5 space-y-3">
            <p className="text-xs font-semibold text-white/40 uppercase tracking-wide">Passwort ändern</p>
            <input className={INPUT} type="password" placeholder="Aktuelles Passwort" value={currentPw} onChange={e => setCurrentPw(e.target.value)} />
            <input className={INPUT} type="password" placeholder="Neues Passwort (min. 6 Zeichen)" value={newPw} onChange={e => setNewPw(e.target.value)} />
          </div>

          {editMsg && (
            <p className={`text-sm text-center px-1 ${editMsg.startsWith('✅') ? 'text-emerald-400' : 'text-red-400'}`}>{editMsg}</p>
          )}

          <button
            onClick={handleSaveEdit}
            disabled={editLoading}
            className="w-full bg-[#7C5CBF] hover:bg-[#6B4DAE] text-white font-semibold py-3.5 rounded-xl transition-colors disabled:opacity-60"
          >
            {editLoading ? 'Speichern…' : 'Speichern'}
          </button>
        </div>
      </AppShell>
    );
  }

  if (view === 'delete') {
    return (
      <AppShell>
        <div className="pt-14 px-4 pb-3 flex items-center gap-3">
          <button onClick={() => setView('main')} className="text-white/60 hover:text-white transition-colors">
            <svg viewBox="0 0 20 20" fill="currentColor" className="w-6 h-6">
              <path fillRule="evenodd" d="M17 10a.75.75 0 01-.75.75H5.612l4.158 3.96a.75.75 0 11-1.04 1.08l-5.5-5.25a.75.75 0 010-1.08l5.5-5.25a.75.75 0 111.04 1.08L5.612 9.25H16.25A.75.75 0 0117 10z" clipRule="evenodd" />
            </svg>
          </button>
          <h1 className="text-lg font-bold text-red-400">Konto löschen</h1>
        </div>

        <div className="px-4 space-y-4 pb-8">
          <div className="bg-red-500/10 border border-red-500/25 rounded-2xl p-5">
            <p className="text-red-400 font-semibold mb-1">Achtung – unwiderruflich</p>
            <p className="text-white/50 text-sm leading-relaxed">
              Dein Konto, deine Freundschaften und dein Profil werden dauerhaft gelöscht. Deine erstellten Events bleiben anonym erhalten.
            </p>
          </div>

          <div className="bg-[#252830] rounded-2xl p-5 space-y-3">
            <p className="text-xs font-semibold text-white/40 uppercase tracking-wide">Zur Bestätigung Passwort eingeben</p>
            <input
              className={INPUT}
              type="password"
              placeholder="Passwort"
              value={deletePw}
              onChange={e => setDeletePw(e.target.value)}
            />
          </div>

          {deleteMsg && <p className="text-red-400 text-sm text-center">{deleteMsg}</p>}

          <button
            onClick={handleDelete}
            disabled={deleteLoading || !deletePw}
            className="w-full bg-red-500/20 hover:bg-red-500/30 border border-red-500/40 text-red-400 font-semibold py-3.5 rounded-xl transition-colors disabled:opacity-40"
          >
            {deleteLoading ? 'Löschen…' : 'Konto dauerhaft löschen'}
          </button>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="pt-14 px-4 pb-3 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Profil</h1>
        <button
          onClick={handleLogout}
          className="flex items-center gap-1.5 text-red-400 text-sm font-medium hover:text-red-300 transition-colors"
        >
          <svg viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
            <path fillRule="evenodd" d="M3 4.25A2.25 2.25 0 015.25 2h5.5A2.25 2.25 0 0113 4.25v2a.75.75 0 01-1.5 0v-2a.75.75 0 00-.75-.75h-5.5a.75.75 0 00-.75.75v11.5c0 .414.336.75.75.75h5.5a.75.75 0 00.75-.75v-2a.75.75 0 011.5 0v2A2.25 2.25 0 0110.75 18h-5.5A2.25 2.25 0 013 15.75V4.25z" clipRule="evenodd" />
            <path fillRule="evenodd" d="M6 10a.75.75 0 01.75-.75h9.546l-1.048-.943a.75.75 0 111.004-1.114l2.5 2.25a.75.75 0 010 1.114l-2.5 2.25a.75.75 0 11-1.004-1.114l1.048-.943H6.75A.75.75 0 016 10z" clipRule="evenodd" />
          </svg>
          Logout
        </button>
      </div>

      {/* Profile card */}
      <div className="mx-4 bg-[#252830] rounded-2xl p-6 flex flex-col items-center gap-3">
        <div className="relative">
          <UserAvatar key={photoKey} username={currentUser!} displayName={currentDisplayName ?? undefined} size={80} />
          <button
            onClick={() => fileRef.current?.click()}
            disabled={uploading}
            className="absolute bottom-0 right-0 w-7 h-7 bg-[#7C5CBF] rounded-full flex items-center justify-center shadow-lg active:scale-90 transition-transform"
          >
            {uploading
              ? <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" />
              : <svg viewBox="0 0 16 16" fill="currentColor" className="w-3.5 h-3.5 text-white"><path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" /></svg>
            }
          </button>
          <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handlePhotoChange} />
        </div>
        <div className="text-center">
          <h2 className="text-xl font-bold">{currentDisplayName ?? currentUser}</h2>
          {currentDisplayName && currentDisplayName !== currentUser && (
            <p className="text-white/30 text-xs mt-0.5">@{currentUser}</p>
          )}
          <span className="inline-block mt-1.5 bg-[#7C5CBF]/20 text-[#a07de0] text-xs font-medium px-3 py-1 rounded-full">
            {rsvpd.length} {rsvpd.length === 1 ? 'Zusage' : 'Zusagen'}
          </span>
        </div>

        <button
          onClick={() => setView('edit')}
          className="mt-1 flex items-center gap-1.5 text-white/40 text-xs hover:text-white/70 transition-colors"
        >
          <svg viewBox="0 0 16 16" fill="currentColor" className="w-3.5 h-3.5">
            <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
          </svg>
          Profil bearbeiten
        </button>
      </div>

      {/* Notifications */}
      <div className="mx-4 mt-3 bg-[#252830] rounded-2xl p-5 space-y-2">
        <p className="text-xs font-semibold text-white/40 uppercase tracking-wide mb-3">Benachrichtigungen</p>
        <button
          onClick={async () => {
            setTestMsg('1/3 Berechtigung prüfen...');
            const perm = Notification.permission;
            setTestMsg(`1/3 Berechtigung: ${perm}`);
            await new Promise(r => setTimeout(r, 600));
            setTestMsg('2/3 Subscription erstellen...');
            const result = await enablePush(currentUser!);
            setTestMsg(result === 'ok' ? '✅ Gespeichert! Jetzt Test senden.' : `❌ ${result}`);
          }}
          className="w-full py-3 rounded-xl bg-[#7C5CBF]/20 border border-[#7C5CBF]/40 text-[#a07de0] text-sm font-medium hover:bg-[#7C5CBF]/30 transition-colors"
        >
          Notifications aktivieren
        </button>
        <button
          onClick={async () => {
            setTestMsg('Sende...');
            const res = await fetch('/api/push/test', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ username: currentUser }),
            });
            const data = await res.json();
            setTestMsg(data.ok ? '✅ Gesendet – schau aufs Handy!' : `❌ ${data.error}`);
          }}
          className="w-full py-3 rounded-xl bg-white/5 border border-white/10 text-white/50 text-sm font-medium hover:bg-white/10 transition-colors"
        >
          Test-Notification senden
        </button>
        {testMsg && <p className="pt-1 text-xs text-white/50 text-center">{testMsg}</p>}
      </div>

      {/* RSVPs */}
      <div className="px-4 mt-6">
        <h2 className="text-base font-bold text-white/80 mb-3">Meine Zusagen</h2>
        {rsvpd.length === 0 ? (
          <div className="bg-[#252830] rounded-2xl p-6 text-center text-white/30">Noch keine Zusagen</div>
        ) : (
          <div className="space-y-2">
            {rsvpd.map(event => (
              <button
                key={event.id}
                onClick={() => router.push(`/event/${event.id}`)}
                className="w-full bg-[#252830] rounded-xl px-4 py-3.5 flex items-center gap-3 hover:bg-[#2e3240] transition-colors text-left"
              >
                <svg viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5 text-green-400 shrink-0">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.857-9.809a.75.75 0 00-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 10-1.06 1.061l2.5 2.5a.75.75 0 001.137-.089l4-5.5z" clipRule="evenodd" />
                </svg>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-white text-sm truncate">{event.title}</p>
                  <p className="text-white/40 text-xs mt-0.5">
                    {format(new Date(event.dateTime), 'EEE, dd.MM. – HH:mm', { locale: de })}
                  </p>
                </div>
                <svg viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4 text-white/20 shrink-0">
                  <path fillRule="evenodd" d="M7.21 14.77a.75.75 0 01.02-1.06L11.168 10 7.23 6.29a.75.75 0 111.04-1.08l4.5 4.25a.75.75 0 010 1.08l-4.5 4.25a.75.75 0 01-1.06-.02z" clipRule="evenodd" />
                </svg>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Danger zone */}
      <div className="px-4 mt-6 pb-8">
        <button
          onClick={() => setView('delete')}
          className="w-full py-3 rounded-xl bg-red-500/8 border border-red-500/20 text-red-400/70 text-sm font-medium hover:bg-red-500/15 hover:text-red-400 transition-colors"
        >
          Konto löschen
        </button>
      </div>
    </AppShell>
  );
}
