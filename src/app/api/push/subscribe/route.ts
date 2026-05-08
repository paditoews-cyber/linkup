import { NextRequest, NextResponse } from 'next/server';
import { kv } from '@vercel/kv';

export async function POST(req: NextRequest) {
  const { username, subscription } = await req.json();
  if (!username || !subscription) {
    return NextResponse.json({ error: 'missing fields' }, { status: 400 });
  }
  await kv.set(`push:${username}`, subscription);
  return NextResponse.json({ ok: true });
}
