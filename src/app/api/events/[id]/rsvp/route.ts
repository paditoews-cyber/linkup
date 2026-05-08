import { NextRequest, NextResponse } from 'next/server';
import { getEvents, saveEvents } from '@/lib/redis';
import { Event, RsvpStatus } from '@/types';

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const { username, status }: { username: string; status: RsvpStatus } = await req.json();
  const events = await getEvents();
  await saveEvents(
    events.map((e: Event) =>
      e.id === params.id
        ? { ...e, rsvps: { ...e.rsvps, [username]: status } }
        : e,
    ),
  );
  return NextResponse.json({ ok: true });
}
