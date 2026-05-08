import { NextRequest, NextResponse } from 'next/server';
import { Redis } from '@upstash/redis';
import webpush from 'web-push';
import { VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, VAPID_SUBJECT } from '@/lib/vapid';

export async function POST(req: NextRequest) {
  webpush.setVapidDetails(VAPID_SUBJECT, VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY);

  const redis = new Redis({
    url: process.env.KV_REST_API_URL!,
    token: process.env.KV_REST_API_TOKEN!,
  });

  const { usernames, title, body, url } = await req.json();

  await Promise.allSettled(
    (usernames as string[]).map(async (username: string) => {
      const sub = await redis.get(`push:${username}`);
      if (!sub) return;
      await webpush.sendNotification(
        sub as webpush.PushSubscription,
        JSON.stringify({ title, body, url }),
      );
    })
  );

  return NextResponse.json({ ok: true });
}
