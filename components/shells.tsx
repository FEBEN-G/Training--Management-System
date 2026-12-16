'use client';
import Link from 'next/link';
import { Award, BarChart3, BookOpen, CalendarCheck, ClipboardList, GraduationCap, History, Home, LogOut, Mail, Menu, Search, Settings, User, UserPlus, Users, type LucideIcon } from 'lucide-react';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useApp } from '@/lib/providers';
import { cn, Toaster, Modal, Skeleton, Banner } from './ui';
import { useTx, Tx } from './tx';
import { LangSwitch, ThemeSwitch, TopBrand } from './brand';
import { initials } from '@/lib/format';

/* ---------------- Public ---------------- */
export function PublicShell({ children }: { children: React.ReactNode }) {
  const { me, t } = useApp();
  return (
    <div className="min-h-dvh flex flex-col">
      <header className="sticky top-0 z-30 border-b border-outline-variant bg-surface">
        <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-2 px-4 md:h-[72px] md:px-8">
          <TopBrand href="/" mark />
          <nav aria-label="Site" className="hidden items-center gap-7 text-[15px] font-semibold text-ink-variant md:flex">
            <Link href="/#trainings" className="hover:text-primary">{t('nav.trainings', 'Trainings')}</Link>
            <Link href="/#how" className="hover:text-primary">{t('home.how', 'How it works')}</Link>
            <Link href="/verify-certificate" className="hover:text-primary">{t('home.verify', 'Verify certificate')}</Link>
          </nav>
          <div className="flex items-center gap-1 md:gap-2">
            <LangSwitch plain /><ThemeSwitch />
            <Link href={me ? (me.role === 'admin' ? '/admin' : '/app') : '/signin'} className="inline-flex h-10 items-center whitespace-nowrap rounded-lg border border-field px-3.5 text-sm font-semibold hover:border-primary hover:text-primary">{me ? (me.role === 'admin' ? t('nav.dashboard', 'Dashboard') : 'My account') : t('nav.signin', 'Sign in')}</Link>
            {!me && <Link href="/signup" className="hidden h-10 items-center whitespace-nowrap rounded-lg bg-primary px-4 text-sm font-semibold text-on-primary shadow-[0_10px_20px_-10px_var(--color-primary)] hover:brightness-110 lg:inline-flex"><Tx>{"Get started"}</Tx></Link>}
          </div>
        </div>
      </header>
      <main className="flex-1">{children}</main>
      <footer className="border-t border-outline-variant bg-surface">
        <div className="mx-auto grid max-w-[1200px] gap-8 px-4 py-10 md:grid-cols-[2fr_1fr_1.5fr] md:px-8">
          <div><TopBrand href="/" /><p className="mt-3 max-w-sm text-sm text-ink-variant">DBH Training and Research Development PLC · Developing Business Hallmark.</p></div>
          <div className="text-sm"><p className="font-bold"><Tx>{"Explore"}</Tx></p><ul className="mt-3 space-y-2 text-ink-variant">{[['/#trainings', 'All trainings'], ['/verify-certificate', 'Verify certificate'], ['/signin?next=/admin', 'Staff sign in']].map(([href, label]) => <li key={href}><Link href={href} className="hover:text-primary"><Tx>{label}</Tx></Link></li>)}</ul></div>
          <div className="text-sm"><p className="font-bold"><Tx>{"Contact"}</Tx></p><ul className="mt-3 space-y-2 text-ink-variant"><li>CMC Palm Building, 6th floor, Office #606, Addis Ababa</li><li><a href="tel:+251912206026" className="hover:text-primary">+251 912 206 026</a></li><li><a href="mailto:consultancy@dbhplc.com" className="hover:text-primary">consultancy@dbhplc.com</a></li><li><a href="https://t.me/dbhconsultancyplc" target="_blank" rel="noreferrer" className="hover:text-primary">Telegram</a> · <a href="https://dbhplc.com" target="_blank" rel="noreferrer" className="hover:text-primary">dbhplc.com</a></li></ul></div>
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
  const cell = (on: boolean, Icon: LucideIcon, label: string) => <span className={cn('flex h-12 w-full max-w-[80px] flex-col items-center justify-center gap-0.5 rounded-lg', on ? 'bg-primary-container text-primary' : 'text-ink-variant')}><Icon aria-hidden className={cn('size-5 transition-transform', on && 'scale-110')} /><span className="max-w-full truncate px-0.5 text-[11px] font-bold">{tx(label)}</span></span>;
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
        <button onClick={() => setMenu(true)} aria-label="Account menu" className="h-9 rounded-lg border border-ink px-2.5 text-[13px] font-bold whitespace-nowrap">{initials(me.name)}<span className="hidden sm:inline"> · Account</span></button></>} />
      <aside className="fixed bottom-0 left-0 top-[68px] z-20 hidden w-[230px] overflow-y-auto border-r border-outline-variant bg-surface p-4 lg:block">
        <nav className="space-y-2" aria-label="Trainee">{items.map(i => <Link key={i.href} href={i.href} aria-current={i.match(path) ? 'page' : undefined} className={cn('group flex h-11 items-center gap-3 rounded-lg px-3 text-[15px] transition-colors', i.match(path) ? 'bg-primary font-bold text-on-primary shadow-card' : 'text-ink-variant hover:bg-primary-container hover:text-primary')}><i.glyph aria-hidden className="size-4.5 transition-transform group-hover:scale-110" /><span className="flex-1">{i.label}</span>{i.href === '/app/registrations' && needs > 0 && <span className="size-2 rounded-full bg-error" aria-label="Needs attention" />}</Link>)}</nav>
        <div className="mt-4 space-y-4 border-t border-outline-variant pt-4"><Link href="/" className="block px-3 text-sm font-bold hover:underline"><Tx>{"Public site"}</Tx></Link><p className="eyebrow">DBH · Addis Ababa</p></div>
      </aside>
      <main className="px-4 pb-28 pt-[88px] lg:ml-[230px] lg:px-11 lg:pb-14 lg:pt-[112px]"><div className="mx-auto max-w-[1130px]">{!me.emailVerified && <div className="mb-4"><Banner tone="warn" title="Verify your email to register" action={<Link className="font-bold underline" href="/verify"><Tx>{"Verify now"}</Tx></Link>}>We use it to send your approval and certificate.</Banner></div>}{children}</div></main>
      <BottomBar items={items} path={path} />
      <Modal open={menu} onClose={() => setMenu(false)} title="Account" footer={<button onClick={out} className="h-10 w-full rounded-lg border border-ink text-sm font-bold text-error">{t('nav.signout', 'Sign out')}</button>}>
        <p className="font-bold">{me.name}</p><p className="text-ink-variant">{me.email}</p>
        <div className="mt-4 grid gap-1.5">{items.map(i => <Link key={i.href} href={i.href} onClick={() => setMenu(false)} className="flex h-11 items-center gap-3 rounded-lg border border-outline-variant px-3 font-bold"><i.glyph aria-hidden className="size-4" />{i.label}</Link>)}<Link href="/" className="flex h-11 items-center px-3 text-sm font-bold"><Tx>{"Public site"}</Tx></Link></div>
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
      <header className="fixed inset-x-0 top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-outline-variant bg-surface px-4 lg:left-[248px] lg:h-[68px] lg:px-8">
        <div className="lg:hidden"><TopBrand href="/admin" /></div>
        <form action="/admin/review" role="search" className="hidden h-10 w-full max-w-md items-center gap-2 rounded-lg border border-field px-3 focus-within:border-primary focus-within:ring-4 focus-within:ring-primary/15 lg:flex">
          <Search aria-hidden className="size-4 shrink-0 text-ink-variant" /><input type="hidden" name="status" value="all" /><input name="q" aria-label="Search registrations" placeholder="Search name, phone or reference" className="min-w-0 flex-1 bg-transparent text-sm outline-none" />
        </form>
        <div className="flex items-center gap-2"><LangSwitch /><ThemeSwitch />
          <span aria-hidden className="hidden size-10 items-center justify-center rounded-full bg-primary-container text-sm font-bold text-primary sm:inline-flex">{initials(me.name)}</span></div>
      </header>
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[248px] flex-col border-r border-outline-variant bg-surface lg:flex">
        <div className="flex h-[68px] shrink-0 items-center border-b border-outline-variant px-5"><TopBrand href="/admin" sub="Admin workspace" /></div>
        <nav aria-label="Admin" className="flex-1 space-y-4 overflow-y-auto px-3 py-4">{groups.map(([g, items]) => (
          <div key={g}><p className="mb-1.5 px-3 text-xs font-semibold text-ink-variant">{g}</p>
            {items.map(i => { const on = i.match(path); return <Link key={i.href} href={i.href} aria-current={on ? 'page' : undefined} className={cn('flex h-10 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors', on ? 'bg-primary-container font-semibold text-primary' : 'text-ink hover:bg-surface-low hover:text-primary')}><i.glyph aria-hidden className={cn('size-4.5', on ? 'text-primary' : 'text-ink-variant')} /><span className="flex-1">{i.label}</span>{i.href === '/admin/review' && pending > 0 && <span className="num rounded-full bg-primary px-2 text-xs font-semibold text-on-primary">{pending}</span>}</Link>; })}</div>))}</nav>
        <div className="flex shrink-0 items-center gap-3 border-t border-outline-variant p-4"><span aria-hidden className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-primary-container text-sm font-bold text-primary">{initials(me.name)}</span><div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold">{me.name}</p><p className="text-xs text-ink-variant"><Tx>{"Admin"}</Tx></p></div><button onClick={out} aria-label="Sign out" title="Sign out" className="inline-flex size-9 items-center justify-center rounded-lg border border-outline-variant text-ink-variant hover:border-error hover:text-error"><LogOut aria-hidden className="size-4" /></button></div>
      </aside>
      <main className="px-4 pb-28 pt-[88px] lg:ml-[248px] lg:px-8 lg:pb-14 lg:pt-[96px]"><div className="mx-auto max-w-[1200px]">{children}</div></main>
      <BottomBar items={bar} path={path} onMore={() => setMore(true)} moreOn={!bar.some(i => i.match(path))} />
      <Modal open={more} onClose={() => setMore(false)} title="Menu" footer={<button onClick={out} className="h-10 w-full rounded-lg border border-ink text-sm font-bold text-error"><Tx>{"Sign out"}</Tx></button>}>
        <div className="space-y-4">{groups.map(([g, items]) => <div key={g}><p className="eyebrow mb-1.5">{g}</p><div className="grid grid-cols-2 gap-2">{items.map(i => <Link key={i.href} href={i.href} onClick={() => setMore(false)} className={cn('flex min-h-11 items-center gap-2 rounded-lg border px-3 py-2 text-sm font-bold', i.match(path) ? 'border-primary bg-primary text-on-primary' : 'border-outline-variant')}><i.glyph aria-hidden className="size-4 shrink-0" />{i.label}</Link>)}</div></div>)}</div>
      </Modal>
      <Toaster />
    </div>
  );
}
