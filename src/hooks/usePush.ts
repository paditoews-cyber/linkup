'use client';
import { useEffect } from 'react';

const VAPID_PUBLIC_KEY = 'BHBVyaCxrs5qxv2f9OciaiHLb4zsQ-d_qkbx8x9IV-hJYjG7mUZWUp2_yl9zrssnYhoXCMm_dmdpZznfbQ8eNUo';

function urlBase64ToUint8Array(base64url: string) {
  const base64 = base64url.trim().replace(/-/g, '+').replace(/_/g, '/');
  const padding = '='.repeat((4 - (base64.length % 4)) % 4);
  const raw = window.atob(base64 + padding);
  const out = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
  return out;
}

export function usePush(username: string | null) {
  // Only register the service worker silently — no permission request here.
  // Permission + subscription is requested explicitly via enablePush().
  useEffect(() => {
    if (!username || !('serviceWorker' in navigator)) return;
    navigator.serviceWorker.register('/sw.js').catch(() => {});
  }, [username]);
}

export async function enablePush(username: string): Promise<string> {
  if (!('serviceWorker' in navigator)) return 'Dein Browser unterstützt keine Notifications.';
  if (!('PushManager' in window)) return 'Push API nicht verfügbar.';

  try {
    const reg = await navigator.serviceWorker.register('/sw.js');
    await navigator.serviceWorker.ready;

    const permission = await Notification.requestPermission();
    if (permission !== 'granted') return 'Berechtigung verweigert – bitte in den Einstellungen erlauben.';

    const existing = await reg.pushManager.getSubscription();
    const sub = existing ?? await reg.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY),
    });

    const res = await fetch('/api/push/subscribe', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, subscription: sub.toJSON() }),
    });

    return res.ok ? 'ok' : 'Speichern fehlgeschlagen.';
  } catch (e) {
    return `Fehler: ${String(e)}`;
  }
}
