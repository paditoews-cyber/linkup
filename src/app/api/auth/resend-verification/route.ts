import { NextRequest, NextResponse } from 'next/server';
import { randomUUID } from 'crypto';
import { getUserByEmail, saveVerifyToken } from '@/lib/redis';
import { sendVerificationEmail } from '@/lib/email';
import { authRatelimit } from '@/lib/ratelimit';

export async function POST(req: NextRequest) {
  const ip = req.headers.get('x-forwarded-for') ?? 'anonymous';
  const { success } = await authRatelimit.limit(`resend:${ip}`);
  if (!success) {
    return NextResponse.json({ error: 'Zu viele Versuche.' }, { status: 429 });
  }

  const { email } = await req.json();
  if (!email) return NextResponse.json({ error: 'E-Mail fehlt' }, { status: 400 });

  const user = await getUserByEmail(email);
  // always return ok to prevent email enumeration
  if (!user || user.verified) return NextResponse.json({ ok: true });

  const token = randomUUID();
  await saveVerifyToken(token, user.username);
  await sendVerificationEmail(email, token);
  return NextResponse.json({ ok: true });
}
