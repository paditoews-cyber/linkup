import { NextRequest, NextResponse } from 'next/server';
import { redis } from '@/lib/redis';

export async function GET(_: NextRequest, { params }: { params: { username: string } }) {
  const image = await redis.get<string>(`avatar:${params.username}`);
  if (!image) return NextResponse.json({ image: null }, { status: 404 });
  return NextResponse.json({ image });
}
