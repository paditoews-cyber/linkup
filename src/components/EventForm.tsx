'use client';
import { useState } from 'react';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';
import AppShell from '@/components/AppShell';
import UserAvatar from '@/components/UserAvatar';
import DateTimePicker from '@/components/DateTimePicker';
import LocationPicker, { LocationResult } from '@/components/LocationPicker';
import { useAuth } from '@/context/AuthContext';
import { useEvents } from '@/context/EventContext';
import { CATEGORIES, EventStatus, EventMode, getEventMode } from '@/types';

interface Props {
  editId?: string;
  onSaved: () => void;
  onCancel: () => void;
}

const INPUT =
  'w-full rounded-xl px-4 py-3 text-white text-sm outline-none transition ' +
  'border border-white/10 bg-[#1a1d24] placeholder-white/30 ' +
  'focus:border-[#7C5CBF] focus:ring-2 focus:ring-[#7C5CBF]/30';

export default function EventForm({ editId, onSaved, onCancel }: Props) {
  const { currentUser, currentDisplayName, allUsers } = useAuth();
  const { findById, createEvent, updateEvent } = useEvents();

  const existing = editId ? findById(editId) : undefined;

  const [title, setTitle] = useState(existing?.title ?? '');
  const [description, setDescription] = useState(existing?.description ?? '');
  const [dateTime, setDateTime] = useState<Date | null>(
    existing ? new Date(existing.dateTime) : null,
  );
  const [showPicker, setShowPicker] = useState(false);
  const [location, setLocation] = useState<LocationResult | null>(
    existing?.locationLat ? {
      display: existing.location,
      address: existing.locationAddress,
      lat: existing.locationLat,
      lng: existing.locationLng!,
    } : null,
  );
  const [invited, setInvited] = useState<string[]>(existing?.invitedUsers ?? []);
  const [status, setStatus] = useState<EventStatus>(existing?.status ?? 'geplant');
  const [category, setCategory] = useState(existing?.category ?? '');
  const [festThreshold, setFestThreshold] = useState(existing?.festThreshold ?? 0);
  const [maxSpots, setMaxSpots] = useState(existing?.maxSpots ?? 0);
  const [mode, setMode] = useState<EventMode>(existing ? getEventMode(existing) : 'privat');
  const [allowPlusOne, setAllowPlusOne] = useState(existing?.allowPlusOne ?? false);
  const [friendsInviteFriends, setFriendsInviteFriends] = useState(existing?.friendsInviteFriends ?? false);
  const [error, setError] = useState('');

  const otherUsers = allUsers.filter(u => u.username !== currentUser);

  const toggleUser = (u: string) =>
    setInvited(prev => prev.includes(u) ? prev.filter(x => x !== u) : [...prev, u]);

  const getDisplayName = (username: string) =>
    allUsers.find(u => u.username === username)?.displayName ?? username;

  const [saving, setSaving] = useState(false);

  const handleSubmit = async () => {
    if (!title.trim()) return setError('Titel ist erforderlich.');
    if (!location) return setError('Ort ist erforderlich.');
    if (!dateTime) return setError('Datum und Uhrzeit sind erforderlich.');
    if (!category) return setError('Bitte eine Kategorie wählen.');
    setError('');
    setSaving(true);

    let invitedUsers = mode === 'privat' ? invited : [];
    if (mode === 'offen') {
      const res = await fetch(`/api/friends?username=${encodeURIComponent(currentUser!)}`);
      const fData = await res.json();
      invitedUsers = fData.friends ?? [];
    }

    const data = {
      title: title.trim(),
      description: description.trim(),
      location: location.display,
      locationAddress: location.address,
      locationLat: location.lat,
      locationLng: location.lng,
      dateTime: dateTime.toISOString(),
      creatorUsername: currentUser!,
      creatorDisplayName: currentDisplayName ?? currentUser!,
      invitedUsers,
      status,
      category,
      festThreshold: festThreshold > 0 ? festThreshold : undefined,
      maxSpots: maxSpots > 0 ? maxSpots : undefined,
      mode,
      allowPlusOne: mode === 'privat' && allowPlusOne ? true : undefined,
      friendsInviteFriends: mode === 'offen' && friendsInviteFriends ? true : undefined,
    };

    if (existing) {
      await updateEvent({ ...existing, ...data });
    } else {
      await createEvent(data);
    }
    onSaved();
  };

  return (
    <>
      <AppShell>
        <div className="pt-14 px-4 pb-3 flex items-center gap-3">
          <button onClick={onCancel} className="text-white/60 hover:text-white transition-colors">
            <svg viewBox="0 0 20 20" fill="currentColor" className="w-6 h-6">
              <path fillRule="evenodd" d="M17 10a.75.75 0 01-.75.75H5.612l4.158 3.96a.75.75 0 11-1.04 1.08l-5.5-5.25a.75.75 0 010-1.08l5.5-5.25a.75.75 0 111.04 1.08L5.612 9.25H16.25A.75.75 0 0117 10z" clipRule="evenodd" />
            </svg>
          </button>
          <h1 className="text-lg font-bold">{existing ? 'Event bearbeiten' : 'Neues Event'}</h1>
        </div>

        <div className="px-4 space-y-3 pb-8">
          {/* Grundinfos */}
          <div className="bg-[#252830] rounded-2xl p-5 space-y-3">
            <input
              className={INPUT}
              placeholder="Titel *"
              value={title}
              onChange={e => setTitle(e.target.value)}
            />
            <textarea
              className={`${INPUT} resize-none`}
              placeholder="Beschreibung (optional)"
              rows={3}
              value={description}
              onChange={e => setDescription(e.target.value)}
            />
            <LocationPicker value={location} onChange={setLocation} />

            {/* Date/time trigger */}
            <button
              onClick={() => setShowPicker(true)}
              className={`w-full rounded-xl px-4 py-3 text-sm text-left transition border ${
                dateTime
                  ? 'border-white/10 bg-[#1a1d24] text-white'
                  : 'border-white/10 bg-[#1a1d24] text-white/30'
              }`}
            >
              <span className="flex items-center gap-2">
                <svg viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4 shrink-0 text-white/40">
                  <path fillRule="evenodd" d="M5.75 2a.75.75 0 01.75.75V4h7V2.75a.75.75 0 011.5 0V4h.25A2.75 2.75 0 0118 6.75v8.5A2.75 2.75 0 0115.25 18H4.75A2.75 2.75 0 012 15.25v-8.5A2.75 2.75 0 014.75 4H5V2.75A.75.75 0 015.75 2zm-1 5.5c-.69 0-1.25.56-1.25 1.25v6.5c0 .69.56 1.25 1.25 1.25h10.5c.69 0 1.25-.56 1.25-1.25v-6.5c0-.69-.56-1.25-1.25-1.25H4.75z" clipRule="evenodd" />
                </svg>
                {dateTime
                  ? format(dateTime, 'EEEE, dd. MMMM yyyy · HH:mm \'Uhr\'', { locale: de })
                  : 'Datum & Uhrzeit wählen *'}
              </span>
            </button>
          </div>

          {/* Status */}
          <div className="bg-[#252830] rounded-2xl p-5">
            <p className="text-xs font-semibold text-white/40 uppercase tracking-wide mb-3">Status</p>
            <div className="flex gap-3">
              {(['geplant', 'fest'] as EventStatus[]).map(s => {
                const isFest = s === 'fest';
                const active = status === s;
                return (
                  <button
                    key={s}
                    onClick={() => setStatus(s)}
                    className={`flex-1 flex items-center justify-center gap-2.5 py-3 rounded-xl border transition-all text-sm font-medium ${
                      active
                        ? isFest
                          ? 'bg-emerald-500/15 border-emerald-500 text-emerald-400'
                          : 'bg-blue-500/15 border-blue-500 text-blue-400'
                        : 'border-white/10 text-white/40 hover:border-white/20'
                    }`}
                  >
                    <span className="relative flex h-2.5 w-2.5">
                      {active && (
                        <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-60 ${isFest ? 'bg-emerald-400' : 'bg-blue-400'}`} />
                      )}
                      <span className={`relative inline-flex rounded-full h-2.5 w-2.5 ${active ? (isFest ? 'bg-emerald-400' : 'bg-blue-400') : 'bg-white/20'}`} />
                    </span>
                    {isFest ? 'Fest' : 'Geplant'}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Kategorie */}
          <div className="bg-[#252830] rounded-2xl p-5">
            <p className="text-xs font-semibold text-white/40 uppercase tracking-wide mb-3">Kategorie *</p>
            <div className="grid grid-cols-3 gap-2">
              {CATEGORIES.map(c => (
                <button
                  key={c.label}
                  onClick={() => setCategory(c.label)}
                  className={`flex flex-col items-center gap-1.5 py-3 rounded-xl border transition-all ${
                    category === c.label
                      ? 'bg-[#7C5CBF]/20 border-[#7C5CBF]'
                      : 'bg-[#1a1d24] border-white/8 hover:border-white/20'
                  }`}
                >
                  <span className="text-2xl leading-none">{c.emoji}</span>
                  <span className={`text-[10px] text-center leading-tight px-1 ${category === c.label ? 'text-white/90' : 'text-white/40'}`}>
                    {c.label}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Auto-Fest */}
          <div className="bg-[#252830] rounded-2xl p-5">
            <p className="text-xs font-semibold text-white/40 uppercase tracking-wide mb-3">Automatisch Fest</p>
            <div className="flex items-center gap-3">
              <p className="text-sm text-white/60 flex-1">Ab wie vielen Zusagen auf Fest wechseln?</p>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setFestThreshold(t => Math.max(0, t - 1))}
                  className="w-8 h-8 rounded-lg bg-white/8 text-white/60 flex items-center justify-center text-lg leading-none active:scale-90 transition-transform"
                >−</button>
                <span className="text-white font-bold w-6 text-center text-base">
                  {festThreshold === 0 ? '—' : festThreshold}
                </span>
                <button
                  onClick={() => setFestThreshold(t => t + 1)}
                  className="w-8 h-8 rounded-lg bg-white/8 text-white/60 flex items-center justify-center text-lg leading-none active:scale-90 transition-transform"
                >+</button>
              </div>
            </div>
            {festThreshold > 0 && (
              <p className="text-xs text-emerald-400 mt-2">
                Wechselt bei {festThreshold} Zusage{festThreshold !== 1 ? 'n' : ''} automatisch auf Fest
              </p>
            )}
          </div>

          {/* Kapazität */}
          <div className="bg-[#252830] rounded-2xl p-5">
            <p className="text-xs font-semibold text-white/40 uppercase tracking-wide mb-3">Kapazität</p>
            <div className="flex items-center gap-3">
              <p className="text-sm text-white/60 flex-1">Maximale Teilnehmerzahl</p>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setMaxSpots(t => Math.max(0, t - 1))}
                  className="w-8 h-8 rounded-lg bg-white/8 text-white/60 flex items-center justify-center text-lg leading-none active:scale-90 transition-transform"
                >−</button>
                <span className="text-white font-bold w-6 text-center text-base">
                  {maxSpots === 0 ? '∞' : maxSpots}
                </span>
                <button
                  onClick={() => setMaxSpots(t => t + 1)}
                  className="w-8 h-8 rounded-lg bg-white/8 text-white/60 flex items-center justify-center text-lg leading-none active:scale-90 transition-transform"
                >+</button>
              </div>
            </div>
            {maxSpots > 0 && (
              <p className="text-xs text-white/35 mt-2">Voll bei {maxSpots} Zusagen</p>
            )}
          </div>

          {/* Sichtbarkeit */}
          <div className="bg-[#252830] rounded-2xl p-5 space-y-4">
            <p className="text-xs font-semibold text-white/40 uppercase tracking-wide">Sichtbarkeit</p>
            <div className="grid grid-cols-3 gap-1.5">
              {([
                { key: 'privat' as EventMode, label: 'Privat', activeBg: 'bg-yellow-500/15', activeBorder: 'border-yellow-500', activeText: 'text-yellow-400', dot: 'bg-yellow-400' },
                { key: 'offen' as EventMode, label: 'Offen', activeBg: 'bg-[#7C5CBF]/15', activeBorder: 'border-[#7C5CBF]', activeText: 'text-[#a07de0]', dot: 'bg-[#7C5CBF]' },
                { key: 'öffentlich' as EventMode, label: 'Öffentlich', activeBg: 'bg-red-500/15', activeBorder: 'border-red-500', activeText: 'text-red-400', dot: 'bg-red-500' },
              ]).map(m => (
                <button
                  key={m.key}
                  onClick={() => setMode(m.key)}
                  className={`py-2.5 rounded-xl border transition-all text-sm font-medium flex items-center justify-center gap-1.5 ${
                    mode === m.key
                      ? `${m.activeBg} ${m.activeBorder} ${m.activeText}`
                      : 'border-white/10 text-white/35 hover:border-white/20'
                  }`}
                >
                  <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${mode === m.key ? m.dot : 'bg-white/20'}`} />
                  {m.label}
                </button>
              ))}
            </div>

            {mode === 'privat' && (
              <div className="space-y-3">
                <p className="text-xs text-white/35">Nur ausgewählte Freunde sehen dieses Event.</p>
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm text-white font-medium">Plus-One erlauben</p>
                    <p className="text-xs text-white/40 mt-0.5">Jeder Gast kann einen Freund mitbringen</p>
                  </div>
                  <Toggle value={allowPlusOne} onChange={setAllowPlusOne} />
                </div>
              </div>
            )}

            {mode === 'offen' && (
              <div className="space-y-3">
                <p className="text-xs text-white/35">Alle deine Freunde werden automatisch eingeladen und benachrichtigt.</p>
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm text-white font-medium">Freunde laden Freunde ein</p>
                    <p className="text-xs text-white/40 mt-0.5">Freunde von Freunden sehen das Event im Feed</p>
                  </div>
                  <Toggle value={friendsInviteFriends} onChange={setFriendsInviteFriends} />
                </div>
              </div>
            )}

            {mode === 'öffentlich' && (
              <p className="text-xs text-white/35">Erscheint im Entdecken-Tab für alle Nutzer.</p>
            )}
          </div>

          {/* Einladen – nur für Privat */}
          {mode === 'privat' && (
            <div className="bg-[#252830] rounded-2xl p-5">
              <p className="text-xs font-semibold text-white/40 uppercase tracking-wide mb-3">Einladen</p>
              <div className="space-y-1">
                {otherUsers.map(({ username: u, displayName: dn }) => (
                  <button
                    key={u}
                    onClick={() => toggleUser(u)}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all border ${
                      invited.includes(u)
                        ? 'bg-[#7C5CBF]/15 border-[#7C5CBF]/50'
                        : 'border-transparent hover:bg-white/5'
                    }`}
                  >
                    <UserAvatar username={u} displayName={dn} size={28} />
                    <div className="flex-1 text-left">
                      <p className="text-sm text-white/80">{dn}</p>
                      <p className="text-[11px] text-white/30">@{u}</p>
                    </div>
                    {invited.includes(u) && (
                      <svg viewBox="0 0 16 16" fill="currentColor" className="w-4 h-4 text-[#7C5CBF]">
                        <path fillRule="evenodd" d="M12.416 3.376a.75.75 0 01.208 1.04l-5 7.5a.75.75 0 01-1.154.114l-3-3a.75.75 0 011.06-1.06l2.353 2.353 4.493-6.74a.75.75 0 011.04-.207z" clipRule="evenodd" />
                      </svg>
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}

          {error && <p className="text-red-400 text-sm px-1">{error}</p>}

          <button
            onClick={handleSubmit}
            disabled={saving}
            className="w-full py-4 bg-[#7C5CBF] rounded-2xl text-white font-semibold text-base hover:bg-[#6b4dab] transition-colors active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {saving ? (existing ? 'Speichert…' : 'Wird erstellt…') : (existing ? 'Speichern' : 'Event erstellen')}
          </button>
        </div>
      </AppShell>

      {showPicker && (
        <DateTimePicker
          value={dateTime}
          onChange={setDateTime}
          onClose={() => setShowPicker(false)}
        />
      )}
    </>
  );
}

function Toggle({ value, onChange }: { value: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      type="button"
      onClick={() => onChange(!value)}
      className={`w-12 h-6 rounded-full transition-colors relative shrink-0 overflow-hidden ${value ? 'bg-[#7C5CBF]' : 'bg-white/15'}`}
    >
      <span className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${value ? 'translate-x-6' : 'translate-x-0'}`} />
    </button>
  );
}
