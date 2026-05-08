import { NextRequest, NextResponse } from 'next/server';
import { Redis } from '@upstash/redis';
import webpush from 'web-push';

export async function POST(req: NextRequest) {
  const { username } = await req.json();

  const redis = new Redis({
    url: process.env.KV_REST_API_URL!,
    token: process.env.KV_REST_API_TOKEN!,
  });

  const sub = await redis.get(`push:${username}`);

  if (!sub) {
    return NextResponse.json({ ok: false, error: 'Keine Subscription für diesen User gespeichert.' });
  }

  try {
    webpush.setVapidDetails(
      `mailto:${process.env.VAPID_SUBJECT}`,
      process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY!,
      process.env.VAPID_PRIVATE_KEY!,
    );
    await webpush.sendNotification(
      sub as webpush.PushSubscription,
      JSON.stringify({ title: '✅ Test erfolgreich!', body: 'Notifications funktionieren.', url: '/' }),
    );
    return NextResponse.json({ ok: true });
  } catch (e: unknown) {
    return NextResponse.json({ ok: false, error: String(e) });
  }
}
