import { NextRequest, NextResponse } from 'next/server';
import { getEvents, saveEvents } from '@/lib/redis';
import { Event, getEventMode } from '@/types';

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const { invitedBy, usernames }: { invitedBy: string; usernames: string[] } = await req.json();
  const events = await getEvents();
  const event: Event | undefined = events.find((e: Event) => e.id === params.id);

  if (!event) return NextResponse.json({ error: 'Event nicht gefunden' }, { status: 404 });

  const mode = getEventMode(event);
  const isCreator = event.creatorUsername === invitedBy;
  const isInvited = event.invitedUsers.includes(invitedBy);

  if (mode === 'offen') {
    // any invited user or creator can invite friends
    if (!isCreator && !isInvited) {
      return NextResponse.json({ error: 'Nicht erlaubt' }, { status: 403 });
    }
  } else if (mode === 'privat') {
    // only if allowPlusOne and inviter RSVP'd ja
    if (!event.allowPlusOne) return NextResponse.json({ error: 'Nicht erlaubt' }, { status: 403 });
    if (!isCreator && event.rsvps[invitedBy] !== 'ja') {
      return NextResponse.json({ error: 'Nur Zugesagte können einladen' }, { status: 403 });
    }
  } else {
    return NextResponse.json({ error: 'Nicht erlaubt' }, { status: 403 });
  }

  const jaCount = Object.values(event.rsvps).filter(v => v === 'ja').length;
  const remaining = event.maxSpots ? event.maxSpots - jaCount : Infinity;
  const toAdd = usernames
    .filter(u => !event.invitedUsers.includes(u) && u !== event.creatorUsername)
    .slice(0, remaining === Infinity ? usernames.length : remaining);

  if (toAdd.length === 0) return NextResponse.json({ ok: true, addedCount: 0 });

  const updatedEvent = { ...event, invitedUsers: [...event.invitedUsers, ...toAdd] };
  await saveEvents(events.map((e: Event) => e.id === params.id ? updatedEvent : e));

  return NextResponse.json({ ok: true, addedCount: toAdd.length });
}
