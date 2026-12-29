import type { Metadata, Viewport } from 'next';
import { Baloo_2, Caveat } from 'next/font/google';
import './globals.css';

const baloo = Baloo_2({ subsets: ['latin', 'latin-ext'], weight: ['500', '700', '800'], variable: '--font-baloo' });
const caveat = Caveat({ subsets: ['latin', 'latin-ext'], weight: '600', variable: '--font-caveat' });

export const metadata: Metadata = {
  title: 'Povala, denná hra',
  description: 'Posvieť si na babkinej povale a uhádni, čo sa v nej skrýva. Každý deň nové vlajky, staré slová, slang, IT a medicína.',
  appleWebApp: { capable: true, title: 'Povala', statusBarStyle: 'black-translucent' },
  openGraph: { title: 'Povala, denná hra', description: 'Každý deň nové hádanky na babkinej povale.', locale: 'sk_SK', type: 'website' },
};

export const viewport: Viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover', themeColor: '#1c0f1f' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="sk" className={`${baloo.variable} ${caveat.variable}`}>
      <body data-m="hub">{children}</body>
    </html>
  );
}
