import { Resend } from 'resend';

const FROM = process.env.RESEND_FROM ?? 'LinkUp <onboarding@resend.dev>';
const BASE_URL = process.env.NEXT_PUBLIC_APP_URL ?? 'https://linkup-jet.vercel.app';

export async function sendVerificationEmail(email: string, token: string) {
  const resend = new Resend(process.env.RESEND_API_KEY!);
  const link = `${BASE_URL}/api/auth/verify?token=${token}`;
  await resend.emails.send({
    from: FROM,
    to: email,
    subject: 'Bestätige deine E-Mail – LinkUp',
    html: `
      <div style="font-family:sans-serif;max-width:480px;margin:0 auto;background:#1a1d24;color:#fff;padding:40px 32px;border-radius:16px">
        <div style="text-align:center;margin-bottom:32px">
          <div style="display:inline-block;background:#7C5CBF;width:56px;height:56px;border-radius:14px;line-height:56px;font-size:28px">🔗</div>
          <h1 style="margin:16px 0 4px;font-size:24px;font-weight:700">LinkUp</h1>
          <p style="margin:0;color:rgba(255,255,255,.45);font-size:14px">Konto bestätigen</p>
        </div>
        <p style="font-size:15px;line-height:1.6;color:rgba(255,255,255,.8)">
          Fast geschafft! Klicke auf den Button um deine E-Mail-Adresse zu bestätigen und dein Konto zu aktivieren.
        </p>
        <div style="text-align:center;margin:32px 0">
          <a href="${link}"
            style="display:inline-block;background:#7C5CBF;color:#fff;text-decoration:none;font-weight:600;font-size:15px;padding:14px 32px;border-radius:12px">
            E-Mail bestätigen
          </a>
        </div>
        <p style="font-size:12px;color:rgba(255,255,255,.3);text-align:center;margin:0">
          Dieser Link ist 24 Stunden gültig. Falls du kein Konto erstellt hast, ignoriere diese E-Mail.
        </p>
      </div>
    `,
  });
}
