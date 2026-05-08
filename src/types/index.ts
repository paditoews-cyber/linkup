export type RsvpStatus = 'ja' | 'vielleicht' | 'nein';
export type EventStatus = 'geplant' | 'fest';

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
  location: string;        // Kurzname (Stadt/Ort) für Feed-Anzeige
  locationAddress: string; // Volle Adresse für Detail-Seite
  locationLat?: number;
  locationLng?: number;
  dateTime: string;
  creatorUsername: string;
  invitedUsers: string[];
  rsvps: Record<string, RsvpStatus>;
  status: EventStatus;
  category: string;
}

export const USERS: Record<string, string> = {
  Patrick: 'pt',
  Lukas: 'lb',
  user1: 'pw1',
  user2: 'pw2',
  user3: 'pw3',
  user4: 'pw4',
  user5: 'pw5',
  user6: 'pw6',
  user7: 'pw7',
  user8: 'pw8',
  user9: 'pw9',
};

export const ALL_USERS = Object.keys(USERS);
