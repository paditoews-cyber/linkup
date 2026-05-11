import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { getUser, getUserByEmail, createSession, buildDisplayName } from '@/lib/redis';
import { authRatelimit } from '@/lib/ratelimit';

export async function POST(req: NextRequest) {
  const ip = req.headers.get('x-forwarded-for') ?? 'anonymous';
  const { success } = await authRatelimit.limit(`login:${ip}`);
  if (!success) {
    return NextResponse.json({ error: 'Zu viele Versuche. Bitte 15 Minuten warten.' }, { status: 429 });
  }

  const { username, password } = await req.json();
  const input = (username ?? '').trim();
  const isEmail = input.includes('@');
  const user = isEmail ? await getUserByEmail(input) : await getUser(input);

  if (!user) {
    return NextResponse.json({ error: 'Ungültige Anmeldedaten' }, { status: 401 });
  }

  const valid = await bcrypt.compare(password as string, user.passwordHash);
  if (!valid) {
    return NextResponse.json({ error: 'Ungültige Anmeldedaten' }, { status: 401 });
  }

  if (user.verified === false) {
    return NextResponse.json({
      error: 'E-Mail noch nicht bestätigt. Bitte prüfe dein Postfach.',
      unverified: true,
      email: user.email,
    }, { status: 403 });
  }

  const token = await createSession(user.username);
  const displayName = buildDisplayName(user);
  const res = NextResponse.json({ username: user.username, displayName });
  res.cookies.set('linkup-session', token, {
    httpOnly: true, sameSite: 'lax', path: '/', maxAge: 60 * 60 * 24 * 30,
  });
  return res;
}
