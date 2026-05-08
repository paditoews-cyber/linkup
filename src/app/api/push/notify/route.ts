import { NextRequest, NextResponse } from 'next/server';
import { kv } from '@vercel/kv';
import webpush from 'web-push';

webpush.setVapidDetails(
  `mailto:${process.env.VAPID_SUBJECT}`,
  process.env.VAPID_PUBLIC_KEY!,
  process.env.VAPID_PRIVATE_KEY!,
);

export async function POST(req: NextRequest) {
  const { usernames, title, body, url } = await req.json();

  const results = await Promise.allSettled(
    (usernames as string[]).map(async username => {
      const sub = await kv.get(`push:${username}`);
      if (!sub) return;
      await webpush.sendNotification(
        sub as webpush.PushSubscription,
        JSON.stringify({ title, body, url }),
      );
    })
  );

  return NextResponse.json({ ok: true, results: results.map(r => r.status) });
}
