import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { randomUUID } from 'crypto';
import { getUser, getUserByEmail, saveUser, buildDisplayName, saveVerifyToken } from '@/lib/redis';
import { authRatelimit } from '@/lib/ratelimit';
import { sendVerificationEmail } from '@/lib/email';

export async function POST(req: NextRequest) {
  const ip = req.headers.get('x-forwarded-for') ?? 'anonymous';
  const { success } = await authRatelimit.limit(`register:${ip}`);
  if (!success) {
    return NextResponse.json({ error: 'Zu viele Versuche. Bitte 15 Minuten warten.' }, { status: 429 });
  }

  const { username, password, email, firstName, lastName } = await req.json();

  const u = (username ?? '').trim();
  const e = (email ?? '').trim().toLowerCase();
  const fn = (firstName ?? '').trim();
  const ln = (lastName ?? '').trim();

  if (!u || !password || !e) {
    return NextResponse.json({ error: 'Alle Felder ausfüllen' }, { status: 400 });
  }
  if (u.length < 2 || u.length > 20) {
    return NextResponse.json({ error: 'Benutzername: 2–20 Zeichen' }, { status: 400 });
  }
  if (!/^[a-zA-ZäöüÄÖÜß0-9_]+$/.test(u)) {
    return NextResponse.json({ error: 'Nur Buchstaben, Zahlen und _' }, { status: 400 });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)) {
    return NextResponse.json({ error: 'Ungültige E-Mail-Adresse' }, { status: 400 });
  }
  if ((password as string).length < 6) {
    return NextResponse.json({ error: 'Passwort min. 6 Zeichen' }, { status: 400 });
  }

  const [existingUser, existingEmail] = await Promise.all([getUser(u), getUserByEmail(e)]);
  if (existingUser) {
    return NextResponse.json({ error: 'Benutzername bereits vergeben' }, { status: 409 });
  }
  if (existingEmail) {
    return NextResponse.json({ error: 'E-Mail-Adresse bereits registriert' }, { status: 409 });
  }

  const passwordHash = await bcrypt.hash(password as string, 10);
  await saveUser(u, passwordHash, e, fn || undefined, ln || undefined, false);

  const token = randomUUID();
  await saveVerifyToken(token, u);
  await sendVerificationEmail(e, token);

  const displayName = buildDisplayName({ username: u, passwordHash, firstName: fn || undefined, lastName: ln || undefined });
  return NextResponse.json({ ok: true, email: e, displayName });
}
