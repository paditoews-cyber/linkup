import { Redis } from '@upstash/redis';

export const redis = new Redis({
  url: process.env.KV_REST_API_URL!,
  token: process.env.KV_REST_API_TOKEN!,
});

const KEY = 'linkup:events';

export async function getEvents() {
  const data = await redis.get<string>(KEY);
  if (!data) return [];
  return typeof data === 'string' ? JSON.parse(data) : data;
}

export async function saveEvents(events: unknown[]) {
  await redis.set(KEY, JSON.stringify(events));
}
