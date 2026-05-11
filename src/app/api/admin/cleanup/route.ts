import { NextRequest, NextResponse } from 'next/server';
import { getEvents, saveEvents } from '@/lib/redis';
import { Event } from '@/types';

export async function POST(req: NextRequest) {
  if (req.headers.get('x-admin-secret') !== process.env.ADMIN_SECRET) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const { creatorUsername } = await req.json();
  const events = await getEvents() as Event[];
  const before = events.length;
  const filtered = events.filter(
    e => e.creatorUsername?.toLowerCase() !== creatorUsername?.toLowerCase(),
  );
  await saveEvents(filtered);
  return NextResponse.json({ removed: before - filtered.length, remaining: filtered.length });
}
