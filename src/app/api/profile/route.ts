import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { cookies } from 'next/headers';
import {
  getSession, getUser, getUserByEmail,
  updateUser, deleteUser, deleteSession,
} from '@/lib/redis';

async function getAuthedUser(req: NextRequest) {
  const token = cookies().get('linkup-session')?.value;
  if (!token) return null;
  const username = await getSession(token);
  if (!username) return null;
  const user = await getUser(username);
  return user ? { user, token } : null;
}

// PATCH – Profil bearbeiten
export async function PATCH(req: NextRequest) {
  const auth = await getAuthedUser(req);
  if (!auth) return NextResponse.json({ error: 'Nicht eingeloggt' }, { status: 401 });

  const { firstName, lastName, email, currentPassword, newPassword } = await req.json();
  const patch: Record<string, string | boolean> = {};

  if (firstName !== undefined) patch.firstName = (firstName ?? '').trim();
  if (lastName !== undefined) patch.lastName = (lastName ?? '').trim();

  if (email !== undefined) {
    const e = (email ?? '').trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)) {
      return NextResponse.json({ error: 'Ungültige E-Mail-Adresse' }, { status: 400 });
    }
    if (e !== auth.user.email) {
      const existing = await getUserByEmail(e);
      if (existing) {
        return NextResponse.json({ error: 'E-Mail-Adresse bereits vergeben' }, { status: 409 });
      }
      patch.email = e;
    }
  }

  if (newPassword) {
    if (!currentPassword) {
      return NextResponse.json({ error: 'Aktuelles Passwort erforderlich' }, { status: 400 });
    }
    const valid = await bcrypt.compare(currentPassword, auth.user.passwordHash);
    if (!valid) {
      return NextResponse.json({ error: 'Aktuelles Passwort falsch' }, { status: 401 });
    }
    if ((newPassword as string).length < 6) {
      return NextResponse.json({ error: 'Neues Passwort min. 6 Zeichen' }, { status: 400 });
    }
    patch.passwordHash = await bcrypt.hash(newPassword as string, 10);
  }

  await updateUser(auth.user.username, patch);
  return NextResponse.json({ ok: true });
}

// DELETE – Konto löschen
export async function DELETE(req: NextRequest) {
  const auth = await getAuthedUser(req);
  if (!auth) return NextResponse.json({ error: 'Nicht eingeloggt' }, { status: 401 });

  const { password } = await req.json();
  const valid = await bcrypt.compare(password ?? '', auth.user.passwordHash);
  if (!valid) {
    return NextResponse.json({ error: 'Falsches Passwort' }, { status: 401 });
  }

  await deleteSession(auth.token);
  await deleteUser(auth.user.username);

  const res = NextResponse.json({ ok: true });
  res.cookies.set('linkup-session', '', { maxAge: 0, path: '/' });
  return res;
}
