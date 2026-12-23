import type { Metadata, Viewport } from 'next';
import { Darker_Grotesque, Figtree } from 'next/font/google';
import Background from '@/components/background';
import './globals.css';

const loud = Darker_Grotesque({ subsets: ['latin'], weight: '900', variable: '--font-loud' });
const text = Figtree({ subsets: ['latin'], variable: '--font-text' });

export const metadata: Metadata = {
  title: { default: 'MindWell', template: '%s | MindWell' },
  manifest: '/manifest.webmanifest',
  appleWebApp: { capable: true, title: 'MindWell', statusBarStyle: 'default' },
  description: 'Choose your people on a good day. Reach them all with one button on a bad one.',
};
export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#2b0f2e' };

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${loud.variable} ${text.variable}`}>
      <body>{children}<Background /></body>
    </html>
  );
}
