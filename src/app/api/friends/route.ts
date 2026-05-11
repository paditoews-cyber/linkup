import { NextRequest, NextResponse } from 'next/server';
import { redis } from '@/lib/redis';
import {
  getIncomingRequests, getSentRequests,
  saveIncomingRequests, saveSentRequests,
} from '@/lib/redis';

function friendKey(username: string) { return `friends:${username}`; }

async function getFriends(username: string): Promise<string[]> {
  const data = await redis.get<unknown>(friendKey(username));
  if (!data) return [];
  return typeof data === 'string' ? JSON.parse(data) : (data as string[]);
}

async function saveFriends(username: string, list: string[]) {
  await redis.set(friendKey(username), JSON.stringify(list));
}

export async function GET(req: NextRequest) {
  const username = req.nextUrl.searchParams.get('username');
  if (!username) return NextResponse.json({ friends: [], incoming: [], sent: [] });
  const [friends, incoming, sent] = await Promise.all([
    getFriends(username),
    getIncomingRequests(username),
    getSentRequests(username),
  ]);
  return NextResponse.json({ friends, incoming, sent });
}

export async function POST(req: NextRequest) {
  const { username, targetUsername, action }: {
    username: string;
    targetUsername: string;
    action: 'request' | 'accept' | 'decline' | 'remove';
  } = await req.json();

  if (!username || !targetUsername || username === targetUsername) {
    return NextResponse.json({ error: 'Invalid' }, { status: 400 });
  }

  if (action === 'request') {
    const [incoming, sent] = await Promise.all([
      getIncomingRequests(targetUsername),
      getSentRequests(username),
    ]);
    if (!incoming.includes(username)) {
      await saveIncomingRequests(targetUsername, [...incoming, username]);
    }
    if (!sent.includes(targetUsername)) {
      await saveSentRequests(username, [...sent, targetUsername]);
    }
  }

  if (action === 'accept') {
    // username accepts a request from targetUsername
    const [myFriends, theirFriends, myIncoming, theirSent] = await Promise.all([
      getFriends(username),
      getFriends(targetUsername),
      getIncomingRequests(username),
      getSentRequests(targetUsername),
    ]);
    await Promise.all([
      saveFriends(username, myFriends.includes(targetUsername) ? myFriends : [...myFriends, targetUsername]),
      saveFriends(targetUsername, theirFriends.includes(username) ? theirFriends : [...theirFriends, username]),
      saveIncomingRequests(username, myIncoming.filter(u => u !== targetUsername)),
      saveSentRequests(targetUsername, theirSent.filter(u => u !== username)),
    ]);
  }

  if (action === 'decline') {
    const [myIncoming, theirSent] = await Promise.all([
      getIncomingRequests(username),
      getSentRequests(targetUsername),
    ]);
    await Promise.all([
      saveIncomingRequests(username, myIncoming.filter(u => u !== targetUsername)),
      saveSentRequests(targetUsername, theirSent.filter(u => u !== username)),
    ]);
  }

  if (action === 'remove') {
    const [myFriends, theirFriends] = await Promise.all([
      getFriends(username),
      getFriends(targetUsername),
    ]);
    await Promise.all([
      saveFriends(username, myFriends.filter(f => f !== targetUsername)),
      saveFriends(targetUsername, theirFriends.filter(f => f !== username)),
    ]);
  }

  const [friends, incoming, sent] = await Promise.all([
    getFriends(username),
    getIncomingRequests(username),
    getSentRequests(username),
  ]);
  return NextResponse.json({ ok: true, friends, incoming, sent });
}
