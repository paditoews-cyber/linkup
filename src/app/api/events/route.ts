import { NextRequest, NextResponse } from 'next/server';
import { v4 as uuid } from 'uuid';
import { getEvents, saveEvents } from '@/lib/redis';
import { Event } from '@/types';

export async function GET() {
  const events = await getEvents();
  return NextResponse.json(events);
}

export async function POST(req: NextRequest) {
  const data = await req.json();
  const events = await getEvents();
  const event: Event = { ...data, id: uuid(), rsvps: {} };
  await saveEvents([...events, event]);
  return NextResponse.json(event);
}
