import { NextRequest, NextResponse } from 'next/server';
import { redis } from '@/lib/redis';

export async function POST(req: NextRequest) {
  const { username, image }: { username: string; image: string } = await req.json();
  await redis.set(`avatar:${username}`, image);
  return NextResponse.json({ ok: true });
}
