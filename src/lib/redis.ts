import { Redis } from '@upstash/redis';

export const redis = new Redis({
  url: process.env.KV_REST_API_URL!,
  token: process.env.KV_REST_API_TOKEN!,
});

const EVENTS_KEY = 'linkup:events';
const USERS_KEY = 'linkup:users';

// ── Events ──────────────────────────────────────────────────────────────────

export async function getEvents() {
  const data = await redis.get<string>(EVENTS_KEY);
  if (!data) return [];
  return typeof data === 'string' ? JSON.parse(data) : data;
}

export async function saveEvents(events: unknown[]) {
  await redis.set(EVENTS_KEY, JSON.stringify(events));
}

// ── Users ────────────────────────────────────────────────────────────────────

export type UserRecord = {
  username: string;
  passwordHash: string;
  email?: string;
  firstName?: string;
  lastName?: string;
  verified?: boolean;
};

export interface UserInfo {
  username: string;
  displayName: string;
}

export function buildDisplayName(r: UserRecord): string {
  if (r.firstName && r.lastName) return `${r.firstName} ${r.lastName}`;
  if (r.firstName) return r.firstName;
  return r.username;
}

export async function getUser(username: string): Promise<UserRecord | null> {
  const data = await redis.get<string>(`user:${username.toLowerCase()}`);
  if (!data) return null;
  try {
    return typeof data === 'string' ? (JSON.parse(data) as UserRecord) : (data as unknown as UserRecord);
  } catch { return null; }
}

export async function getUserByEmail(email: string): Promise<UserRecord | null> {
  const username = await redis.get<string>(`email-to-user:${email.toLowerCase()}`);
  if (!username) return null;
  return getUser(typeof username === 'string' ? username : (username as unknown as string));
}

export async function saveUser(
  username: string,
  passwordHash: string,
  email?: string,
  firstName?: string,
  lastName?: string,
  verified = false,
) {
  const obj: UserRecord = { username, passwordHash, verified };
  if (email) obj.email = email.toLowerCase();
  if (firstName) obj.firstName = firstName;
  if (lastName) obj.lastName = lastName;
  await redis.set(`user:${username.toLowerCase()}`, JSON.stringify(obj));
  if (email) await redis.set(`email-to-user:${email.toLowerCase()}`, username);
  const users = await getAllUsers();
  if (!users.some(u => u.username.toLowerCase() === username.toLowerCase())) {
    const displayName = buildDisplayName(obj);
    await redis.set(USERS_KEY, JSON.stringify([...users, { username, displayName }]));
  }
}

export async function updateUser(username: string, patch: Partial<Omit<UserRecord, 'username'>>) {
  const existing = await getUser(username);
  if (!existing) return;
  const updated: UserRecord = { ...existing, ...patch };
  if (patch.email && patch.email !== existing.email) {
    if (existing.email) await redis.del(`email-to-user:${existing.email}`);
    await redis.set(`email-to-user:${patch.email.toLowerCase()}`, username);
  }
  await redis.set(`user:${username.toLowerCase()}`, JSON.stringify(updated));
  // update displayName in users list
  const users = await getAllUsers();
  const newDisplayName = buildDisplayName(updated);
  await redis.set(USERS_KEY, JSON.stringify(
    users.map(u => u.username.toLowerCase() === username.toLowerCase()
      ? { username: u.username, displayName: newDisplayName }
      : u,
    ),
  ));
}

export async function deleteUser(username: string) {
  const user = await getUser(username);
  if (!user) return;
  const lc = username.toLowerCase();
  const dels: Promise<unknown>[] = [
    redis.del(`user:${lc}`),
    redis.del(`freq-in:${lc}`),
    redis.del(`freq-out:${lc}`),
    redis.del(`friends:${lc}`),
    redis.del(`push:${lc}`),
    redis.del(`avatar:${lc}`),
  ];
  if (user.email) dels.push(redis.del(`email-to-user:${user.email}`));
  await Promise.all(dels);
  const users = await getAllUsers();
  await redis.set(USERS_KEY, JSON.stringify(users.filter(u => u.username.toLowerCase() !== lc)));
}

export async function getAllUsers(): Promise<UserInfo[]> {
  const data = await redis.get<string>(USERS_KEY);
  if (!data) return [];
  try {
    const parsed = typeof data === 'string' ? JSON.parse(data) : data;
    if (Array.isArray(parsed) && parsed.length > 0 && typeof parsed[0] === 'string') {
      return (parsed as string[]).map(u => ({ username: u, displayName: u }));
    }
    return parsed as UserInfo[];
  } catch { return []; }
}

export async function getAllUsernames(): Promise<string[]> {
  return (await getAllUsers()).map(u => u.username);
}

// ── Sessions ─────────────────────────────────────────────────────────────────

export async function createSession(username: string): Promise<string> {
  const { randomUUID } = await import('crypto');
  const token = randomUUID();
  await redis.set(`session:${token}`, username, { ex: 60 * 60 * 24 * 30 });
  return token;
}

export async function getSession(token: string): Promise<string | null> {
  const data = await redis.get<string>(`session:${token}`);
  return typeof data === 'string' ? data : null;
}

export async function deleteSession(token: string): Promise<void> {
  await redis.del(`session:${token}`);
}

// ── E-Mail-Verifizierung ──────────────────────────────────────────────────────

export async function saveVerifyToken(token: string, username: string) {
  await redis.set(`verify:${token}`, username, { ex: 60 * 60 * 24 }); // 24h
}

export async function getVerifyToken(token: string): Promise<string | null> {
  const data = await redis.get<string>(`verify:${token}`);
  return typeof data === 'string' ? data : null;
}

export async function deleteVerifyToken(token: string) {
  await redis.del(`verify:${token}`);
}

// ── Friend Requests ───────────────────────────────────────────────────────────

function inKey(username: string) { return `freq-in:${username.toLowerCase()}`; }
function outKey(username: string) { return `freq-out:${username.toLowerCase()}`; }

async function getList(key: string): Promise<string[]> {
  const data = await redis.get<unknown>(key);
  if (!data) return [];
  return typeof data === 'string' ? JSON.parse(data) : (data as string[]);
}

export async function getIncomingRequests(username: string): Promise<string[]> {
  return getList(inKey(username));
}

export async function getSentRequests(username: string): Promise<string[]> {
  return getList(outKey(username));
}

export async function saveIncomingRequests(username: string, list: string[]): Promise<void> {
  await redis.set(inKey(username), JSON.stringify(list));
}

export async function saveSentRequests(username: string, list: string[]): Promise<void> {
  await redis.set(outKey(username), JSON.stringify(list));
}
