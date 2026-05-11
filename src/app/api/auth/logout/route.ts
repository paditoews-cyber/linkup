import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { deleteSession } from '@/lib/redis';

export async function POST() {
  const token = cookies().get('linkup-session')?.value;
  if (token) await deleteSession(token);

  const res = NextResponse.json({ ok: true });
  res.cookies.delete('linkup-session');
  return res;
}
