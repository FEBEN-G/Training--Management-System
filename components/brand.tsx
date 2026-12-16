'use client';
import { Tx } from '@/components/tx';
import Link from 'next/link';
import { Moon, Sun } from 'lucide-react';
import { useApp } from '@/lib/providers';
import { cn } from './ui';
import { ClassroomArt } from './art';

export function Mark() { return (<>{/* eslint-disable-next-line @next/next/no-img-element */}
<img src="/dbh-mark.png" alt="DBH" width={57} height={36} className="h-9 w-auto shrink-0" /></>); }
export function LangSwitch({ plain }: { plain?: boolean }) {
  const { lang, setLang } = useApp();
  return <button onClick={() => setLang(lang === 'en' ? 'am' : 'en')} aria-label="Switch language between English and Amharic" className={cn('h-9 rounded-lg border px-2 text-[13px] font-bold whitespace-nowrap', plain ? 'border-transparent hover:border-outline-variant' : 'border-outline-variant hover:border-ink')}>{plain ? (lang === 'en' ? 'አማርኛ' : 'English') : 'EN / አማርኛ'}</button>;
}
export function ThemeSwitch({ word }: { word?: boolean }) {
  const { toggleTheme, dark } = useApp();
  return <button onClick={toggleTheme} aria-label={dark ? 'Use light theme' : 'Use dark theme'} className={cn('h-9 rounded-lg border px-2 text-[13px] font-bold', word ? 'border-transparent hover:border-outline-variant' : 'border-outline-variant hover:border-ink')}>{word ? (dark ? 'Light' : 'Dark') : dark ? <Sun className="size-4" /> : <Moon className="size-4" />}</button>;
}
export function TopBrand({ sub, href }: { sub?: string; href: string; mark?: boolean }) {
  return (
    <Link href={href} className="flex min-w-0 items-center gap-3">
      <Mark />
      <span className="min-w-0"><span className="hidden sm:block text-sm font-extrabold whitespace-nowrap text-primary">Training Hub</span>{sub && <span className="hidden sm:block truncate text-xs text-ink-variant">{sub}</span>}</span>
    </Link>
  );
}

/** Brand panel with artwork plus form: sign in, sign up, reset and certificate verification. */
export function SplitPage({ headline, children }: { headline: string; children: React.ReactNode }) {
  return (
    <div className="mx-auto grid w-full max-w-[1200px] gap-8 px-4 py-6 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] md:gap-14 md:px-8 md:py-14">
      <aside className="relative hidden h-fit min-h-[360px] flex-col overflow-hidden rounded-2xl bg-gradient-to-br from-[#4c77bb] to-[#16294d] p-7 text-[#fff] shadow-lift md:flex">
        <div className="flex justify-center rounded-xl bg-[#fff] p-5">{/* eslint-disable-next-line @next/next/no-img-element */}
<img src="/dbh-logo.png" alt="DBH Training and Research Development PLC" width={220} height={180} className="h-auto w-[200px]" /></div>
        <p className="mt-7 text-[26px] font-extrabold leading-9">{headline}</p>
        <ClassroomArt className="mt-5 rounded-xl" />
                <p className="mt-5 text-[13px] font-bold"><Tx>{"Addis Ababa, Ethiopia"}</Tx></p>
      </aside>
      <div className="h-fit w-full max-w-[520px] rounded-2xl border border-outline-variant bg-surface p-5 md:p-8">{children}</div>
    </div>
  );
}
