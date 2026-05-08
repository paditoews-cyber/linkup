import { NextRequest, NextResponse } from 'next/server';
import { Redis } from '@upstash/redis';

const redis = new Redis({
  url: process.env.KV_REST_API_URL!,
  token: process.env.KV_REST_API_TOKEN!,
});

export async function POST(req: NextRequest) {
  const { username, subscription } = await req.json();
  if (!username || !subscription) {
    return NextResponse.json({ error: 'missing fields' }, { status: 400 });
  }
  await redis.set(`push:${username}`, subscription);
  return NextResponse.json({ ok: true });
}
