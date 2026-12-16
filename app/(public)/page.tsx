'use client';
import { Tx } from '@/components/tx';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import { useApp } from '@/lib/providers';
import { fdate } from '@/lib/format';
import { cn, Empty, LinkButton } from '@/components/ui';
import { categoryIcon, ClassroomArt, CountUp } from '@/components/art';
import { TrainingCard } from '@/components/training';
import { ArrowRight, BadgeCheck, BookOpen, CalendarDays, GraduationCap, LayoutGrid, Phone, ReceiptText, Search, Users, type LucideIcon } from 'lucide-react';

export default function Home() {
  const { data, t, me } = useApp();
  const [q, setQ] = useState(''); const [all, setAll] = useState(false); const [cat, setCat] = useState('');
  const open = useMemo(() => data.trainings.filter(x => x.visibility === 'public' && x.status === 'open').sort((a, b) => a.startDate.localeCompare(b.startDate)), [data.trainings]);
  const upcoming = open.filter(x => x.startDate >= '2026-12-16');
  const cats = data.categories.filter(c => open.some(x => x.categoryId === c.id));
  const list = (q || all || cat ? open : upcoming).filter(x => !cat || x.categoryId === cat).filter(x => !q || (x.title + x.description + x.venue + x.mode).toLowerCase().includes(q.toLowerCase()));
  const shown = all || q || cat ? list : list.slice(0, 3);
  const seatsTotal = data.certificates.length;
  const stats: [LucideIcon, number, string][] = [[BookOpen, open.length, 'Open trainings'], [Users, data.trainers.length, 'Expert trainers'], [LayoutGrid, data.categories.length, 'Training areas'], [BadgeCheck, seatsTotal, 'Certificates issued']];
  const steps: [LucideIcon, string, string][] = [[Search, t('home.step1', 'Choose a training'), 'Check dates, fee, trainers and seats. Register yourself or a whole team.'], [ReceiptText, t('home.step2', 'Pay and upload your receipt'), 'Pay by bank or Telebirr, then attach the receipt. A person reviews every payment.'], [GraduationCap, t('home.step3', 'Learn and get certified'), 'Attend, complete the assessment and download a certificate anyone can verify.']];
  return (
    <>
      <section className="hero-glow border-b border-outline-variant">
        <div className="mx-auto grid max-w-[1376px] gap-8 px-4 py-9 md:grid-cols-[minmax(0,1fr)_minmax(0,520px)] md:items-center md:px-8 md:py-16">
          <div className="min-w-0">
            <p className="inline-flex items-center gap-2 rounded-full border border-outline-variant bg-surface px-3 py-1 text-[11px] font-bold shadow-card"><span className="relative flex size-2"><span className="absolute inset-0 animate-ping rounded-full bg-success opacity-60" /><span className="relative size-2 rounded-full bg-success" /></span><Tx>{"Registration is open"}</Tx></p>
            <h1 className="mt-5 text-[34px] leading-[42px] md:text-[46px] md:leading-[58px] lg:text-[58px] lg:leading-[70px] font-extrabold tracking-tight">{t('hero.title', 'Training for what’s next.')}</h1>
            <p className="mt-5 max-w-xl text-sm md:text-[15px] md:leading-7 text-ink-variant">{t('hero.sub', 'Practical training in research, data, leadership and professional development. Learn with experts in Ethiopia, online or in person.')}</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <a href="#trainings" className="group inline-flex h-12 items-center gap-2 rounded-lg bg-primary px-5 text-[13px] font-bold text-on-primary shadow-[0_10px_24px_-8px_var(--color-primary)] transition hover:-translate-y-0.5 hover:brightness-110">{t('home.browse', 'Explore trainings')}<ArrowRight aria-hidden className="size-4 transition-transform group-hover:translate-x-1" /></a>
              {!me && <LinkButton href="/signup" variant="secondary" size="lg" className="h-12">{t('nav.signup', 'Create account')}</LinkButton>}
            </div>
          </div>
          <div className="relative min-w-0">
            <ClassroomArt />
            {upcoming[0] && <Link href={`/t/${upcoming[0].slug}`} className="float relative z-10 -mt-4 mx-3 flex items-center gap-3 rounded-xl border border-outline-variant bg-surface p-3 shadow-float md:absolute md:-bottom-4 md:-left-6 md:mx-0 md:w-[300px]">
              <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary text-on-primary"><CalendarDays aria-hidden className="size-5" /></span>
              <span className="min-w-0"><span className="block text-[11px] font-bold text-ink-variant"><Tx>{"Starting soon"}</Tx> · {fdate(upcoming[0].startDate).slice(0, -5)}</span><span className="block truncate text-xs font-bold">{upcoming[0].title}</span></span>
            </Link>}
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[1376px] px-4 md:px-8">
        <ul className="grid grid-cols-2 gap-3 py-6 md:grid-cols-4">{stats.map(([Icon, n, label]) => <li key={label} className="reveal flex items-center gap-3 rounded-xl border border-outline-variant bg-surface p-4 shadow-card"><span className="inline-flex size-11 shrink-0 items-center justify-center rounded-lg bg-primary-container text-primary"><Icon aria-hidden className="size-5" /></span><span className="min-w-0"><span className="num block text-2xl font-extrabold"><CountUp value={n} /></span><span className="block text-[11px] font-bold text-ink-variant"><Tx>{label}</Tx></span></span></li>)}</ul>

        <section id="trainings" className="scroll-mt-24 py-9">
          <div className="flex items-end justify-between gap-3"><h2 className="text-xl md:text-[32px] md:leading-10 font-extrabold"><Tx>{"Upcoming training"}</Tx></h2><button onClick={() => { setAll(!all); setCat(''); }} className="shrink-0 rounded-full border border-outline-variant bg-surface px-3 py-1.5 text-xs font-bold text-primary hover:border-primary"><Tx>{all ? 'Show less' : 'Full catalog'}</Tx></button></div>
          <form onSubmit={e => e.preventDefault()} className="mt-4 flex items-center gap-2 rounded-xl border border-outline-variant bg-surface p-2 shadow-card focus-within:border-primary focus-within:ring-4 focus-within:ring-primary/15">
            <Search aria-hidden className="ml-2 size-4 shrink-0 text-primary" /><input value={q} onChange={e => setQ(e.target.value)} aria-label="Search trainings" placeholder="Search by topic, skill or location" className="h-10 min-w-0 flex-1 bg-transparent px-1 outline-none" />
            <button className="h-10 rounded-lg bg-primary px-4 text-xs font-bold text-on-primary hover:brightness-110">{t('btn.search', 'Search')}</button>
          </form>
          <div className="no-scrollbar -mx-4 mt-3 flex gap-2 overflow-x-auto px-4 md:mx-0 md:flex-wrap md:px-0">{cats.map(c => { const Icon = categoryIcon(c.name); const on = cat === c.id; return <button key={c.id} aria-pressed={on} onClick={() => setCat(on ? '' : c.id)} className={cn('flex h-9 shrink-0 items-center gap-2 rounded-full border px-3.5 text-xs font-bold transition-colors', on ? 'border-primary bg-primary text-on-primary' : 'border-outline-variant bg-surface text-ink-variant hover:border-primary hover:text-primary')}><Icon aria-hidden className="size-3.5" />{c.name}</button>; })}</div>
          {shown.length === 0 ? <Empty title="No results" sub="Try another word." /> : (
            <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{shown.map(x => <TrainingCard key={x.id} t={x} href={`/t/${x.slug}`} />)}</div>)}
        </section>

        <section className="py-9">
          <h2 className="text-xl md:text-[28px] font-extrabold">{t('home.how', 'How it works')}</h2>
          <ol className="mt-5 grid gap-4 md:grid-cols-3">
            {steps.map(([Icon, a, b], i) => <li key={a} className="reveal lift relative overflow-hidden rounded-xl border border-outline-variant bg-surface p-6 shadow-card"><span aria-hidden className="absolute -right-1 -top-4 text-[72px] font-extrabold leading-none text-primary/10">{i + 1}</span><span className="inline-flex size-12 items-center justify-center rounded-xl bg-primary text-on-primary"><Icon aria-hidden className="size-6" /></span><h3 className="mt-4 text-base font-bold">{a}</h3><p className="mt-2 text-ink-variant">{b}</p></li>)}
          </ol>
        </section>

        <section className="reveal relative mb-10 overflow-hidden rounded-2xl bg-inverse p-7 text-[#fff] md:p-11">
          <span aria-hidden className="absolute right-6 top-8 h-3 w-40 rounded bg-[#4c77bb]" /><span aria-hidden className="absolute right-24 top-14 h-3 w-40 rounded bg-[#4c77bb]/50" />
          <h2 className="max-w-xl text-xl font-extrabold md:text-[28px] md:leading-9"><Tx>{"Ready to grow your team?"}</Tx></h2>
          <p className="mt-2 max-w-xl text-[#c9d6ef]"><Tx>{"Register one person or a whole team, pay once and follow every step online."}</Tx></p>
          <div className="mt-5 flex flex-wrap gap-3"><Link href={me ? '/app' : '/signup'} className="inline-flex h-11 items-center gap-2 rounded-lg bg-[#fff] px-5 text-xs font-bold text-[#16294d] hover:brightness-95"><Tx>{"Get started"}</Tx><ArrowRight aria-hidden className="size-4" /></Link><a href="tel:+251912206026" className="inline-flex h-11 items-center gap-2 rounded-lg border border-white/30 px-5 text-xs font-bold hover:bg-white/10"><Phone aria-hidden className="size-4" />+251 912 206 026</a></div>
        </section>
      </div>
    </>
  );
}
