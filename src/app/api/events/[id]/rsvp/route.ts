import { NextRequest, NextResponse } from 'next/server';
import { getEvents, saveEvents } from '@/lib/redis';
import { Event, EventStatus, RsvpStatus } from '@/types';

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const { username, status }: { username: string; status: RsvpStatus } = await req.json();
  const events = await getEvents();
  await saveEvents(
    events.map((e: Event) => {
      if (e.id !== params.id) return e;
      const newRsvps = { ...e.rsvps, [username]: status };
      const jaCount = Object.values(newRsvps).filter(v => v === 'ja').length;
      const autoFest =
        e.festThreshold && e.festThreshold > 0 &&
        jaCount >= e.festThreshold &&
        e.status === 'geplant';
      return {
        ...e,
        rsvps: newRsvps,
        ...(autoFest ? { status: 'fest' as EventStatus } : {}),
      };
    }),
  );
  return NextResponse.json({ ok: true });
}
