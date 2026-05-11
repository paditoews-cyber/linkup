'use client';
import { useState, useEffect } from 'react';

const PALETTE = [
  '#7C5CBF','#5C7CBF','#BF5C7C','#5CBF7C','#BF7C5C',
  '#5CBFBF','#BF5CBF','#7CBF5C','#BFBF5C','#5C5CBF','#BF5C5C',
];

const cache = new Map<string, string | null>();

export function clearAvatarCache(username: string) {
  cache.delete(username);
}

export default function UserAvatar({
  username,
  displayName,
  size = 40,
}: {
  username: string;
  displayName?: string;
  size?: number;
}) {
  const cached = cache.has(username) ? cache.get(username) : undefined;
  const [img, setImg] = useState<string | null>(cached ?? null);

  useEffect(() => {
    if (cache.has(username)) {
      setImg(cache.get(username) ?? null);
      return;
    }
    fetch(`/api/avatar/${encodeURIComponent(username)}`)
      .then(r => (r.ok ? r.json() : null))
      .then(data => {
        const src: string | null = data?.image ?? null;
        cache.set(username, src);
        setImg(src);
      })
      .catch(() => { cache.set(username, null); });
  }, [username]);

  const hash = username.split('').reduce((s, c) => s + c.charCodeAt(0), 0);
  const color = PALETTE[hash % PALETTE.length];

  const initials = displayName
    ? displayName.split(' ').filter(Boolean).map(w => w[0]).slice(0, 2).join('').toUpperCase()
    : username.slice(0, 2).toUpperCase();

  if (img) {
    return (
      <img
        src={img}
        alt={displayName ?? username}
        className="rounded-full object-cover shrink-0"
        style={{ width: size, height: size }}
      />
    );
  }

  return (
    <div
      className="flex items-center justify-center rounded-full font-bold text-white shrink-0 select-none"
      style={{ width: size, height: size, backgroundColor: color, fontSize: Math.round(size * 0.36) }}
    >
      {initials}
    </div>
  );
}
