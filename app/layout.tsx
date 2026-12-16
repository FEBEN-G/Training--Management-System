import type { Metadata, Viewport } from 'next';
import { JetBrains_Mono, Noto_Sans_Ethiopic } from 'next/font/google';
import './globals.css';
import { Providers } from '@/lib/providers';

const mono = JetBrains_Mono({ subsets: ['latin'], variable: '--font-mono-face' });
const ethiopic = Noto_Sans_Ethiopic({ subsets: ['ethiopic'], variable: '--font-ethiopic' });

export const metadata: Metadata = {
  title: { default: 'DBH Training Hub', template: '%s — DBH Training Hub' },
  description: 'Register, pay and certify with DBH Training and Research Development PLC. Developing Business Hallmark.',
};
export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#3d66ab' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${mono.variable} ${ethiopic.variable}`} suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: "try{if(localStorage.getItem('dbh-hub-theme')==='dark')document.documentElement.classList.add('dark')}catch(e){}" }} /></head>
      <body><Providers>{children}</Providers></body>
    </html>
  );
}
