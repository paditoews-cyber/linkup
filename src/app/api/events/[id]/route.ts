import { NextRequest, NextResponse } from 'next/server';
import { getEvents, saveEvents } from '@/lib/redis';
import { Event } from '@/types';

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const updated: Event = await req.json();
  const events = await getEvents();
  await saveEvents(events.map((e: Event) => e.id === params.id ? updated : e));
  return NextResponse.json(updated);
}

export async function DELETE(_: NextRequest, { params }: { params: { id: string } }) {
  const events = await getEvents();
  await saveEvents(events.filter((e: Event) => e.id !== params.id));
  return NextResponse.json({ ok: true });
}
