'use client';
import { usePathname } from 'next/navigation';
import { PublicShell } from '@/components/shells';
import { SplitPage } from '@/components/brand';

const HEAD: Record<string, string> = {
  '/signin': 'Your training starts here.', '/signup': 'Your training starts here.',
  '/forgot': 'Back on track in a minute.', '/reset': 'Back on track in a minute.', '/verify': 'One step left.',
};
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  const headline = HEAD[usePathname()] ?? HEAD['/signin'];
  return <PublicShell><SplitPage headline={headline}>{children}</SplitPage></PublicShell>;
}
