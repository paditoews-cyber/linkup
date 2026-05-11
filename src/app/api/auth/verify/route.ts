import { NextRequest, NextResponse } from 'next/server';
import { getVerifyToken, deleteVerifyToken, updateUser, createSession } from '@/lib/redis';

export async function GET(req: NextRequest) {
  const token = req.nextUrl.searchParams.get('token');
  if (!token) {
    return NextResponse.redirect(new URL('/login?error=invalid', req.url));
  }

  const username = await getVerifyToken(token);
  if (!username) {
    return NextResponse.redirect(new URL('/login?error=expired', req.url));
  }

  await updateUser(username, { verified: true });
  await deleteVerifyToken(token);

  // auto-login after verification
  const session = await createSession(username);
  const res = NextResponse.redirect(new URL('/feed', req.url));
  res.cookies.set('linkup-session', session, {
    httpOnly: true, sameSite: 'lax', path: '/', maxAge: 60 * 60 * 24 * 30,
  });
  return res;
}
