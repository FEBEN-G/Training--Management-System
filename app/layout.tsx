import type { Metadata, Viewport } from 'next';
import { Figtree, Noto_Sans_Ethiopic } from 'next/font/google';
import './globals.css';
import { Providers } from '@/lib/providers';

const sans = Figtree({ subsets: ['latin'], variable: '--font-sans-face' });
const ethiopic = Noto_Sans_Ethiopic({ subsets: ['ethiopic'], variable: '--font-ethiopic' });

export const metadata: Metadata = {
  title: { default: 'DBH Training Hub', template: '%s — DBH Training Hub' },
  description: 'Register, pay and certify with DBH Training and Research Development PLC. Developing Business Hallmark.',
};
export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#0a6cd6' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${ethiopic.variable}`} suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: "try{if(localStorage.getItem('dbh-hub-theme')==='dark')document.documentElement.classList.add('dark')}catch(e){}" }} /></head>
      <body><Providers>{children}</Providers></body>
    </html>
  );
}
