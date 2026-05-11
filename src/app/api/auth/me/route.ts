import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { getSession, getUser, buildDisplayName } from '@/lib/redis';

export async function GET() {
  const token = cookies().get('linkup-session')?.value;
  if (!token) return NextResponse.json({ username: null, displayName: null });

  const username = await getSession(token);
  if (!username) return NextResponse.json({ username: null, displayName: null });

  const user = await getUser(username);
  const displayName = user ? buildDisplayName(user) : username;
  return NextResponse.json({ username, displayName });
}
