import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { AuthProvider } from '@/context/AuthContext';
import { EventProvider } from '@/context/EventContext';
import { FriendsProvider } from '@/context/FriendsContext';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'LinkUp',
  description: 'Plane Events mit deinen Freunden',
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    title: 'LinkUp',
    statusBarStyle: 'black-translucent',
    startupImage: '/apple-touch-icon.png',
  },
  icons: {
    apple: '/apple-touch-icon.png',
  },
};

export const viewport: Viewport = {
  themeColor: '#1a1d24',
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="de">
      <body className={`${inter.className} bg-[#1a1d24] text-white`}>
        <AuthProvider>
          <EventProvider>
            <FriendsProvider>{children}</FriendsProvider>
          </EventProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
