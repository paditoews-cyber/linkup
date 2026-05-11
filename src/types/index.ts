export type RsvpStatus = 'ja' | 'vielleicht' | 'nein';
export type EventStatus = 'geplant' | 'fest';
export type EventMode = 'privat' | 'offen' | 'öffentlich';

export interface Category {
  emoji: string;
  label: string;
}

export const CATEGORIES: Category[] = [
  { emoji: '🎉', label: 'Party' },
  { emoji: '🎂', label: 'Geburtstag' },
  { emoji: '😌', label: 'Chilliger Abend' },
  { emoji: '🤝', label: 'Treffen / Meetup' },
  { emoji: '🎲', label: 'Spieleabend' },
  { emoji: '💑', label: 'Date / romantisches Treffen' },
  { emoji: '🥩', label: 'Grillen' },
  { emoji: '🍽️', label: 'Restaurantbesuch' },
  { emoji: '🥞', label: 'Brunch / Frühstück' },
  { emoji: '👨‍🍳', label: 'Kochen zusammen' },
  { emoji: '🍹', label: 'Bar / Drinks' },
  { emoji: '🏃', label: 'Sport (allgemein)' },
  { emoji: '⚽', label: 'Fußball / Teamsport' },
  { emoji: '💪', label: 'Gym / Training' },
  { emoji: '🚶', label: 'Spaziergang' },
  { emoji: '🥾', label: 'Wandern' },
  { emoji: '🗺️', label: 'Ausflug / Trip' },
  { emoji: '🎬', label: 'Filmabend' },
  { emoji: '📺', label: 'Serienmarathon' },
  { emoji: '🎮', label: 'Gaming Session' },
  { emoji: '🎵', label: 'Konzert / Event' },
  { emoji: '🎨', label: 'Kreativabend' },
  { emoji: '📚', label: 'Lernen / Study Session' },
  { emoji: '💼', label: 'Arbeitstreffen' },
  { emoji: '📋', label: 'Planungstreffen' },
  { emoji: '🛒', label: 'Erledigungen zusammen' },
  { emoji: '🎊', label: 'Feiertag / Event' },
  { emoji: '✈️', label: 'Urlaub / Reise' },
  { emoji: '💍', label: 'Hochzeit / große Feier' },
  { emoji: '🏆', label: 'Abschluss / Jubiläum' },
];

export interface Event {
  id: string;
  title: string;
  description: string;
  location: string;
  locationAddress: string;
  locationLat?: number;
  locationLng?: number;
  dateTime: string;
  creatorUsername: string;
  creatorDisplayName?: string;
  invitedUsers: string[];
  rsvps: Record<string, RsvpStatus>;
  status: EventStatus;
  category: string;
  festThreshold?: number;
  maxSpots?: number;
  mode?: EventMode;
  allowPlusOne?: boolean;
  friendsInviteFriends?: boolean;
  // legacy fields kept for backward compat:
  allowFriendsOfFriends?: boolean;
  isPublic?: boolean;
}

export function getEventMode(e: Event): EventMode {
  if (e.mode) return e.mode;
  if (e.isPublic) return 'öffentlich';
  return 'privat';
}

