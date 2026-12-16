'use client';
import Link from 'next/link';
import { Award, BarChart3, BookOpen, CalendarCheck, ClipboardList, GraduationCap, History, Home, Mail, Menu, Settings, User, UserPlus, Users, type LucideIcon } from 'lucide-react';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useApp } from '@/lib/providers';
import { cn, Toaster, Modal, Skeleton, Banner } from './ui';
import { useTx, Tx } from './tx';
import { LangSwitch, ThemeSwitch, TopBrand } from './brand';
import { initials } from '@/lib/format';

/* ---------------- Public ---------------- */
export function PublicShell({ children }: { children: React.ReactNode }) {
  const { me, t } = useApp(); const path = usePathname();
  const home = path === '/' || path.startsWith('/t/');
  return (
    <div className="min-h-dvh flex flex-col">
      <header className="sticky top-0 z-30 border-b border-outline-variant bg-surface/90 backdrop-blur">
        <div className="mx-auto flex h-16 md:h-[76px] max-w-[1376px] items-center justify-between gap-2 px-4 md:px-8">
          <TopBrand href="/" mark />
          <nav className="flex items-center gap-1 md:gap-2">
            {home ? (<>
              <Link href="/#trainings" className="hidden md:inline px-2 text-xs font-bold hover:underline">{t('nav.trainings', 'Trainings')}</Link>
              <Link href="/verify-certificate" className="hidden md:inline px-2 text-xs font-bold hover:underline">{t('home.verify', 'Verify certificate')}</Link>
            </>) : <Link href="/#trainings" className="hidden sm:inline px-2 text-xs font-bold hover:underline"><Tx>{"All trainings"}</Tx></Link>}
            <LangSwitch plain /><ThemeSwitch word />
            <Link href={me ? (me.role === 'admin' ? '/admin' : '/app') : '/signin'} className="ml-1 inline-flex h-10 items-center whitespace-nowrap rounded-lg border border-outline-variant px-3 text-xs font-bold hover:border-ink">{me ? (me.role === 'admin' ? t('nav.dashboard', 'Dashboard') : 'My account') : t('nav.signin', 'Sign in')}</Link>
          </nav>
        </div>
      </header>
      <main className="flex-1">{children}</main>
      <footer className="border-t border-outline-variant bg-surface">
        <div className="mx-auto flex max-w-[1376px] flex-wrap items-center justify-between gap-3 px-4 py-5 text-[11px] font-bold md:px-8">
          <span>DBH Training and Research Development PLC</span>
          <Link href="/verify-certificate" className="hover:underline"><Tx>{"Verify certificate"}</Tx></Link>
          <Link href="/signin?next=/admin" className="hover:underline"><Tx>{"Staff sign in"}</Tx></Link>
        </div>
      </footer>
      <Toaster />
    </div>
  );
}

/* ---------------- Auth guard ---------------- */
function useGuard(role: 'trainee' | 'admin') {
  const { me, ready } = useApp(); const router = useRouter(); const path = usePathname();
  useEffect(() => {
    if (!ready) return;
    if (!me) router.replace(`/signin?next=${encodeURIComponent(path)}`);
    else if (role === 'admin' && me.role !== 'admin') router.replace('/app');
    else if (role === 'trainee' && me.role === 'admin') router.replace('/admin');
  }, [ready, me, role, router, path]);
  return ready && !!me && (role === 'admin' ? me.role === 'admin' : me.role !== 'admin');
}
function Booting() { return <div className="min-h-dvh p-6 space-y-4 max-w-3xl mx-auto"><p className="eyebrow"><Tx>{"Loading…"}</Tx></p><Skeleton className="h-12 w-64" /><Skeleton className="h-40" /><Skeleton className="h-40" /></div>; }

interface Item { href: string; label: string; glyph: LucideIcon; match: (p: string) => boolean }
const starts = (...l: string[]) => (p: string) => l.some(x => p.startsWith(x));

function BottomBar({ items, path, onMore, moreOn }: { items: Item[]; path: string; onMore?: () => void; moreOn?: boolean }) {
  const tx = useTx();
  const cell = (on: boolean, Icon: LucideIcon, label: string) => <span className={cn('flex h-12 w-full max-w-[80px] flex-col items-center justify-center gap-0.5 rounded-lg', on ? 'bg-primary-container text-primary' : 'text-ink-variant')}><Icon aria-hidden className={cn('size-5 transition-transform', on && 'scale-110')} /><span className="max-w-full truncate px-0.5 text-[9px] font-bold">{tx(label)}</span></span>;
  return (
    <nav aria-label="Main" className="lg:hidden fixed inset-x-0 bottom-0 z-30 border-t border-outline-variant bg-surface pb-safe">
      <ul className={cn('grid h-16 items-center px-1', onMore ? 'grid-cols-5' : 'grid-cols-4')}>
        {items.map(i => <li key={i.href} className="flex min-w-0 justify-center"><Link href={i.href} aria-current={i.match(path) ? 'page' : undefined} className="flex w-full justify-center">{cell(i.match(path), i.glyph, i.label)}</Link></li>)}
        {onMore && <li className="flex justify-center"><button onClick={onMore} className="flex w-full justify-center">{cell(!!moreOn, Menu, 'More')}</button></li>}
      </ul>
    </nav>
  );
}

function TopBar({ home, sub, right }: { home: string; sub: string; right: React.ReactNode }) {
  return (
    <header className="fixed inset-x-0 top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-outline-variant bg-surface px-4 lg:h-[68px] lg:px-7">
      <TopBrand href={home} sub={sub} />
      <div className="flex items-center gap-2">{right}</div>
    </header>
  );
}

/* ---------------- Trainee ---------------- */
export function TraineeShell({ children }: { children: React.ReactNode }) {
  const ok = useGuard('trainee');
  const { me, t, data, signOut } = useApp(); const path = usePathname(); const router = useRouter();
  const [menu, setMenu] = useState(false);
  useEffect(() => { setMenu(false); }, [path]);
  if (!ok || !me) return <Booting />;
  const needs = data.registrations.filter(r => r.userId === me.id && r.status === 'correction').length;
  const items: Item[] = [
    { href: '/app', label: t('nav.trainings', 'Catalog'), glyph: BookOpen, match: p => p === '/app' || p.startsWith('/app/trainings') || p.startsWith('/app/register/') },
    { href: '/app/registrations', label: t('nav.registrations', 'Registrations'), glyph: ClipboardList, match: starts('/app/registrations', '/app/feedback') },
    { href: '/app/certificates', label: t('nav.certificates', 'Certificates'), glyph: Award, match: starts('/app/certificates') },
    { href: '/app/profile', label: t('nav.profile', 'Profile'), glyph: User, match: starts('/app/profile') },
  ];
  const out = () => { setMenu(false); signOut(); router.push('/'); };
  return (
    <div className="min-h-dvh">
      <TopBar home="/app" sub="Training and Research Development PLC" right={<>
        <span className="eyebrow mr-2 hidden xl:inline"><Tx>{"Trainee portal"}</Tx></span><LangSwitch /><ThemeSwitch />
        <button onClick={() => setMenu(true)} aria-label="Account menu" className="h-9 rounded-lg border border-ink px-2.5 text-[11px] font-bold whitespace-nowrap">{initials(me.name)}<span className="hidden sm:inline"> · Account</span></button></>} />
      <aside className="fixed bottom-0 left-0 top-[68px] z-20 hidden w-[230px] overflow-y-auto border-r border-outline-variant bg-surface p-4 lg:block">
        <nav className="space-y-2" aria-label="Trainee">{items.map(i => <Link key={i.href} href={i.href} aria-current={i.match(path) ? 'page' : undefined} className={cn('group flex h-11 items-center gap-3 rounded-lg px-3 text-[13px] transition-colors', i.match(path) ? 'bg-primary font-bold text-on-primary shadow-card' : 'text-ink-variant hover:bg-primary-container hover:text-primary')}><i.glyph aria-hidden className="size-4.5 transition-transform group-hover:scale-110" /><span className="flex-1">{i.label}</span>{i.href === '/app/registrations' && needs > 0 && <span className="size-2 rounded-full bg-error" aria-label="Needs attention" />}</Link>)}</nav>
        <div className="mt-4 space-y-4 border-t border-outline-variant pt-4"><Link href="/" className="block px-3 text-xs font-bold hover:underline"><Tx>{"Public site"}</Tx></Link><p className="eyebrow">DBH · Addis Ababa</p></div>
      </aside>
      <main className="px-4 pb-28 pt-[88px] lg:ml-[230px] lg:px-11 lg:pb-14 lg:pt-[112px]"><div className="mx-auto max-w-[1130px]">{!me.emailVerified && <div className="mb-4"><Banner tone="warn" title="Verify your email to register" action={<Link className="font-bold underline" href="/verify"><Tx>{"Verify now"}</Tx></Link>}>We use it to send your approval and certificate.</Banner></div>}{children}</div></main>
      <BottomBar items={items} path={path} />
      <Modal open={menu} onClose={() => setMenu(false)} title="Account" footer={<button onClick={out} className="h-10 w-full rounded-lg border border-ink text-xs font-bold text-error">{t('nav.signout', 'Sign out')}</button>}>
        <p className="font-bold">{me.name}</p><p className="text-ink-variant">{me.email}</p>
        <div className="mt-4 grid gap-1.5">{items.map(i => <Link key={i.href} href={i.href} onClick={() => setMenu(false)} className="flex h-11 items-center gap-3 rounded-lg border border-outline-variant px-3 font-bold"><i.glyph aria-hidden className="size-4" />{i.label}</Link>)}<Link href="/" className="flex h-11 items-center px-3 text-xs font-bold"><Tx>{"Public site"}</Tx></Link></div>
      </Modal>
      <Toaster />
    </div>
  );
}

/* ---------------- Admin ---------------- */
export function AdminShell({ children }: { children: React.ReactNode }) {
  const ok = useGuard('admin');
  const { me, data, signOut, t } = useApp(); const path = usePathname(); const router = useRouter();
  const [more, setMore] = useState(false);
  useEffect(() => { setMore(false); }, [path]);
  if (!ok || !me) return <Booting />;
  const pending = data.registrations.filter(r => r.status === 'pending').length;
  const link = (href: string, label: string, glyph: LucideIcon, match?: Item['match']): Item => ({ href, label, glyph, match: match ?? starts(href) });
  const groups: [string, Item[]][] = [
    ['Overview', [link('/admin', t('nav.dashboard', 'Dashboard'), Home, p => p === '/admin'), link('/admin/review', 'Registrations', ClipboardList), link('/admin/register', 'Register someone', UserPlus)]],
    ['People', [link('/admin/trainees', t('nav.trainees', 'Trainees'), Users, starts('/admin/trainees', '/admin/duplicates')), link('/admin/trainers', 'Trainers', GraduationCap)]],
    ['Training', [link('/admin/trainings', t('nav.trainings', 'Trainings'), BookOpen), link('/admin/attendance', 'Attendance & grades', CalendarCheck), link('/admin/certificates', 'Certificates', Award), link('/admin/feedback', 'Feedback', BarChart3)]],
    ['Office', [link('/admin/messages', 'Messages', Mail), link('/admin/audit', 'Activity history', History), link('/admin/settings', 'Settings', Settings)]],
  ];
  const bar: Item[] = [
    { href: '/admin', label: 'Home', glyph: Home, match: p => p === '/admin' },
    { href: '/admin/review', label: 'Requests', glyph: ClipboardList, match: starts('/admin/review', '/admin/register') },
    { href: '/admin/trainings', label: 'Trainings', glyph: BookOpen, match: starts('/admin/trainings') },
    { href: '/admin/trainees', label: 'People', glyph: Users, match: starts('/admin/trainees', '/admin/duplicates') },
  ];
  const out = () => { setMore(false); signOut(); router.push('/'); };
  return (
    <div className="min-h-dvh">
      <TopBar home="/admin" sub="Admin workspace" right={<><LangSwitch /><ThemeSwitch /></>} />
      <aside className="fixed bottom-0 left-0 top-[68px] z-20 hidden w-[224px] overflow-y-auto border-r border-outline-variant bg-surface px-4 py-4 lg:block">
        <nav aria-label="Admin" className="space-y-3">{groups.map(([g, items]) => (
          <div key={g}><p className="eyebrow mb-1 px-2">{g}</p>
            {items.map(i => { const on = i.match(path); return <Link key={i.href} href={i.href} aria-current={on ? 'page' : undefined} className={cn('group flex h-9 items-center gap-2.5 rounded-lg px-2.5 text-xs transition-colors', on ? 'bg-primary font-bold text-on-primary shadow-card' : 'text-ink-variant hover:bg-primary-container hover:text-primary')}><i.glyph aria-hidden className="size-4 transition-transform group-hover:scale-110" /><span className="flex-1">{i.label}</span>{i.href === '/admin/review' && pending > 0 && <span className={cn('num rounded-full px-1.5 text-[10px] font-bold', on ? 'bg-white/25' : 'bg-warning-container text-on-warning-container')}>{pending}</span>}</Link>; })}</div>))}</nav>
        <div className="mt-4 border-t border-outline-variant px-2 pt-4"><p className="text-xs font-bold">{me.name}</p><p className="eyebrow"><Tx>{"Admin"}</Tx></p><button onClick={out} className="mt-2 text-[11px] font-bold hover:underline"><Tx>{"Sign out →"}</Tx></button></div>
      </aside>
      <main className="px-4 pb-28 pt-[88px] lg:ml-[224px] lg:px-9 lg:pb-14 lg:pt-[104px]"><div className="mx-auto max-w-[1144px]">{children}</div></main>
      <BottomBar items={bar} path={path} onMore={() => setMore(true)} moreOn={!bar.some(i => i.match(path))} />
      <Modal open={more} onClose={() => setMore(false)} title="Menu" footer={<button onClick={out} className="h-10 w-full rounded-lg border border-ink text-xs font-bold text-error"><Tx>{"Sign out"}</Tx></button>}>
        <div className="space-y-4">{groups.map(([g, items]) => <div key={g}><p className="eyebrow mb-1.5">{g}</p><div className="grid grid-cols-2 gap-2">{items.map(i => <Link key={i.href} href={i.href} onClick={() => setMore(false)} className={cn('flex min-h-11 items-center gap-2 rounded-lg border px-3 py-2 text-xs font-bold', i.match(path) ? 'border-primary bg-primary text-on-primary' : 'border-outline-variant')}><i.glyph aria-hidden className="size-4 shrink-0" />{i.label}</Link>)}</div></div>)}</div>
      </Modal>
      <Toaster />
    </div>
  );
}
