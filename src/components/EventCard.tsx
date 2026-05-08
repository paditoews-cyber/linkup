import Link from 'next/link';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';
import { Event, CATEGORIES } from '@/types';
import { useUserLocation, distanceKm } from '@/hooks/useUserLocation';
import UserAvatar from './UserAvatar';

interface Props {
  event: Event;
  currentUser: string;
  onEdit?: () => void;
  onDelete?: () => void;
}

export default function EventCard({ event, currentUser, onEdit, onDelete }: Props) {
  const rsvp = event.rsvps[currentUser];
  const ja = Object.values(event.rsvps).filter(v => v === 'ja').length;
  const vielleicht = Object.values(event.rsvps).filter(v => v === 'vielleicht').length;
  const nein = Object.values(event.rsvps).filter(v => v === 'nein').length;
  const dateStr = format(new Date(event.dateTime), 'EEE, dd.MM. – HH:mm', { locale: de });
  const cat = CATEGORIES.find(c => c.label === event.category);
  const isFest = event.status === 'fest';
  const userCoords = useUserLocation();
  const dist = (userCoords && event.locationLat && event.locationLng)
    ? distanceKm(userCoords.lat, userCoords.lng, event.locationLat, event.locationLng)
    : null;

  return (
    <div className="mx-4 my-2 bg-[#252830] rounded-2xl overflow-hidden">
      {/* Status accent bar */}
      <div className={`h-[3px] ${isFest ? 'bg-emerald-500' : 'bg-blue-500'}`} />

      <div className="p-4">
        {/* Top row: emoji + title + action buttons */}
        <div className="flex items-start gap-2.5">
          {cat && (
            <span className="text-2xl leading-none mt-0.5 shrink-0">{cat.emoji}</span>
          )}
          <div className="flex-1 min-w-0">
            <Link href={`/event/${event.id}`}>
              <h3 className="text-white font-bold text-[17px] leading-snug">{event.title}</h3>
            </Link>
            {/* Status badge with glowing dot */}
            <div className="flex items-center gap-1.5 mt-1">
              <span className="relative flex h-2 w-2">
                <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-60 ${isFest ? 'bg-emerald-400' : 'bg-blue-400'}`} />
                <span className={`relative inline-flex rounded-full h-2 w-2 ${isFest ? 'bg-emerald-400' : 'bg-blue-400'}`} />
              </span>
              <span className={`text-xs font-medium ${isFest ? 'text-emerald-400' : 'text-blue-400'}`}>
                {isFest ? 'Fest' : 'Geplant'}
              </span>
              {cat && (
                <span className="text-white/25 text-xs">· {cat.label}</span>
              )}
            </div>
          </div>

          {(onEdit || onDelete) && (
            <div className="flex gap-0.5 shrink-0">
              {onEdit && (
                <button
                  onClick={e => { e.preventDefault(); onEdit(); }}
                  className="p-1.5 text-white/40 hover:text-white/80 transition-colors rounded-lg"
                >
                  <svg viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
                    <path d="M5.433 13.917l1.262-3.155A4 4 0 017.58 9.42l6.92-6.918a2.121 2.121 0 013 3l-6.92 6.918c-.383.383-.84.685-1.343.886l-3.154 1.262a.5.5 0 01-.65-.65z" />
                    <path d="M3.5 5.75c0-.69.56-1.25 1.25-1.25H10A.75.75 0 0010 3H4.75A2.75 2.75 0 002 5.75v9.5A2.75 2.75 0 004.75 18h9.5A2.75 2.75 0 0017 15.25V10a.75.75 0 00-1.5 0v5.25c0 .69-.56 1.25-1.25 1.25h-9.5c-.69 0-1.25-.56-1.25-1.25v-9.5z" />
                  </svg>
                </button>
              )}
              {onDelete && (
                <button
                  onClick={e => { e.preventDefault(); onDelete(); }}
                  className="p-1.5 text-red-400/70 hover:text-red-400 transition-colors rounded-lg"
                >
                  <svg viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
                    <path fillRule="evenodd" d="M8.75 1A2.75 2.75 0 006 3.75v.443c-.795.077-1.584.176-2.365.298a.75.75 0 10.23 1.482l.149-.022.841 10.518A2.75 2.75 0 007.596 19h4.807a2.75 2.75 0 002.742-2.53l.841-10.52.149.023a.75.75 0 00.23-1.482A41.03 41.03 0 0014 4.193V3.75A2.75 2.75 0 0011.25 1h-2.5zM10 4c.84 0 1.673.025 2.5.075V3.75c0-.69-.56-1.25-1.25-1.25h-2.5c-.69 0-1.25.56-1.25 1.25v.325C8.327 4.025 9.16 4 10 4zM8.58 7.72a.75.75 0 00-1.5.06l.3 7.5a.75.75 0 101.5-.06l-.3-7.5zm4.34.06a.75.75 0 10-1.5-.06l-.3 7.5a.75.75 0 101.5.06l.3-7.5z" clipRule="evenodd" />
                  </svg>
                </button>
              )}
            </div>
          )}
        </div>

        <Link href={`/event/${event.id}`}>
          {event.description && (
            <p className="mt-2 text-white/45 text-sm leading-relaxed line-clamp-2">{event.description}</p>
          )}

          <div className="mt-3 space-y-1.5">
            <p className="text-white/55 text-sm flex items-center gap-2">
              <svg viewBox="0 0 16 16" fill="currentColor" className="w-3.5 h-3.5 shrink-0 text-white/30">
                <path fillRule="evenodd" d="M4 1.75a.75.75 0 01.75.75V3h6.5V2.5a.75.75 0 011.5 0V3h.25A2.75 2.75 0 0115.75 5.75v7.5A2.75 2.75 0 0113 16H3A2.75 2.75 0 01.25 13.25v-7.5A2.75 2.75 0 013 3h.25V2.5A.75.75 0 014 1.75z" clipRule="evenodd" />
              </svg>
              {dateStr}
            </p>
            <p className="text-white/55 text-sm flex items-center gap-2">
              <svg viewBox="0 0 16 16" fill="currentColor" className="w-3.5 h-3.5 shrink-0 text-white/30">
                <path fillRule="evenodd" d="M8 1.5a4.5 4.5 0 00-4.5 4.5c0 2.89 3.141 6.814 4.208 8.037a.386.386 0 00.584 0C9.359 12.814 12.5 8.89 12.5 6A4.5 4.5 0 008 1.5zM6.5 6a1.5 1.5 0 113 0 1.5 1.5 0 01-3 0z" clipRule="evenodd" />
              </svg>
              {event.location}
              {dist !== null && (
                <span className="text-white/30 text-xs">· {dist} km</span>
              )}
            </p>
          </div>

          <div className="mt-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <UserAvatar username={event.creatorUsername} size={20} />
              <span className="text-white/35 text-xs">{event.creatorUsername}</span>
            </div>
            <div className="flex gap-2">
              <Badge emoji="✅" count={ja} active={rsvp === 'ja'} />
              <Badge emoji="❓" count={vielleicht} active={rsvp === 'vielleicht'} />
              <Badge emoji="❌" count={nein} active={rsvp === 'nein'} />
            </div>
          </div>
        </Link>
      </div>
    </div>
  );
}

function Badge({ emoji, count, active }: { emoji: string; count: number; active: boolean }) {
  return (
    <span className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-xs ${
      active
        ? 'bg-[#7C5CBF]/25 border border-[#7C5CBF] text-white font-semibold'
        : 'bg-white/5 text-white/40'
    }`}>
      {emoji} {count}
    </span>
  );
}
