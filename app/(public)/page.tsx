'use client';
import { Tx } from '@/components/tx';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import { useApp } from '@/lib/providers';
import { fdate } from '@/lib/format';
import { cn, Empty } from '@/components/ui';
import { categoryIcon, ClassroomArt, CountUp } from '@/components/art';
import { TrainingCard } from '@/components/training';
import { ArrowRight, ArrowUpRight, ChevronRight, BadgeCheck, BookOpen, CalendarDays, GraduationCap, LayoutGrid, ReceiptText, Search, ShieldCheck, Users, type LucideIcon } from 'lucide-react';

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
  const next = upcoming.slice(0, 4);
  const title = t('hero.title', 'Training for what’s next.').split(' '); const cut = Math.ceil(title.length / 2);
  const why: [LucideIcon, string, string][] = [[ShieldCheck, 'Checked by a person', 'Every payment receipt is reviewed, and you get the answer by email.'], [Users, 'Teams welcome', 'Register colleagues together, pay once and get a group discount.'], [CalendarDays, 'Clear schedule', 'Sessions, trainers and materials stay on your training page.'], [BadgeCheck, 'Verifiable certificates', 'Each certificate has a code that anyone can check online.']];
  return (
    <>
      <section className="overflow-hidden border-b border-outline-variant bg-surface">
        <div className="mx-auto grid max-w-[1200px] items-center gap-12 px-4 py-12 md:px-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:py-20">
          <div className="min-w-0">
            {next[0] && <Link href={`/t/${next[0].slug}`} className="inline-flex max-w-full items-center gap-3 rounded-full border border-outline-variant bg-surface py-1.5 pl-1.5 pr-3 text-sm font-medium shadow-lift hover:border-primary"><span className="shrink-0 rounded-full bg-primary-container px-3 py-1 font-semibold text-primary"><Tx>{"New"}</Tx></span><span className="truncate">{next[0].title}</span><ChevronRight aria-hidden className="size-4 shrink-0" /></Link>}
            <h1 className="mt-7 text-[34px] leading-[42px] md:text-[48px] md:leading-[56px] tracking-[-0.025em]"><span className="block font-light">{title.slice(0, cut).join(' ')}</span>{' '}<span className="block font-bold">{title.slice(cut).join(' ')}</span></h1>
            <p className="mt-5 max-w-lg text-sm leading-7 text-ink-variant md:text-base">{t('hero.sub', 'Practical training in research, data, leadership and professional development. Learn with experts in Ethiopia, online or in person.')}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="#trainings" className="group inline-flex h-12 items-center gap-2 rounded-lg bg-primary px-6 text-sm font-semibold text-on-primary shadow-[0_12px_24px_-10px_var(--color-primary)] transition hover:brightness-110">{t('home.browse', 'Explore trainings')}<ArrowUpRight aria-hidden className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" /></a>
              <a href="#how" className="inline-flex h-12 items-center rounded-lg border border-field bg-surface px-6 text-sm font-semibold hover:border-primary hover:text-primary">{t('home.how', 'How it works')}</a>
            </div>
          </div>
          <div className="min-w-0">
            <div className="rounded-2xl border border-outline-variant bg-surface p-4 shadow-float md:p-5">
              <div className="flex items-center justify-between gap-3 pb-3"><p className="text-base font-bold"><Tx>{"Trainings"}</Tx></p><a href="#trainings" className="text-sm font-medium text-ink-variant hover:text-primary"><Tx>{"View all"}</Tx></a></div>
              <div className="hidden grid-cols-[minmax(0,1fr)_5rem_6rem] gap-3 border-b border-outline-variant px-2 pb-2 text-[13px] text-ink-variant sm:grid"><span><Tx>{"Training"}</Tx></span><span><Tx>{"Starts"}</Tx></span><span><Tx>{"Format"}</Tx></span></div>
              <ul className="divide-y divide-outline-variant">{next.map(x => { const Icon = categoryIcon(data.categories.find(c => c.id === x.categoryId)?.name); return (
                <li key={x.id}><Link href={`/t/${x.slug}`} className="group grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-lg px-2 py-3 transition hover:bg-surface-low sm:grid-cols-[minmax(0,1fr)_5rem_6rem]">
                  <span className="flex min-w-0 items-center gap-3"><span className="inline-flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary-container text-primary"><Icon aria-hidden className="size-4.5" /></span><span className="truncate text-sm font-medium group-hover:text-primary">{x.title}</span></span>
                  <span className="num whitespace-nowrap text-sm">{fdate(x.startDate).slice(0, -5)}</span>
                  <span className="hidden sm:block"><span className={cn('inline-block whitespace-nowrap rounded-full px-2.5 py-0.5 text-[13px] font-medium', x.mode === 'Online' ? 'bg-primary text-on-primary' : 'bg-primary-container text-primary')}>{x.mode}</span></span>
                </Link></li>); })}</ul>
            </div>
          </div>
          <form action="/verify-certificate" className="flex flex-col gap-4 rounded-2xl border border-outline-variant bg-surface-low p-4 md:p-5 lg:col-span-2 lg:flex-row lg:items-center lg:justify-between lg:gap-8">
            <div className="flex items-center gap-3.5"><span className="inline-flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary-container text-primary"><ShieldCheck aria-hidden className="size-5.5" /></span>
              <div><p className="font-bold"><Tx>{"Check a certificate"}</Tx></p><p className="text-sm text-ink-variant"><Tx>{"Enter the code printed on it."}</Tx></p></div></div>
            <div className="flex w-full flex-col gap-2 sm:flex-row lg:max-w-md">
              <input name="code" required aria-label="Certificate code" placeholder="DBH-XXXX-XXXX" className="h-11 min-w-0 rounded-lg border border-field bg-surface px-3.5 text-sm uppercase outline-none focus:border-primary focus:ring-4 focus:ring-primary/15 sm:flex-1" />
              <button className="h-11 shrink-0 rounded-lg bg-primary px-7 text-sm font-semibold text-on-primary hover:brightness-110"><Tx>{"Verify"}</Tx></button>
            </div>
          </form>
        </div>
      </section>

      <div className="mx-auto max-w-[1200px] px-4 md:px-8">
        <section className="py-14 md:py-20">
          <Heading title="A simpler way to train with DBH" sub="Register, pay and follow your training in one place." />
          <div className="mt-8 grid overflow-hidden rounded-2xl border border-outline-variant bg-surface lg:grid-cols-2">
            <div className="flex items-center justify-center border-b border-outline-variant bg-surface-low p-6 lg:border-b-0 lg:border-r"><ClassroomArt className="max-w-md" /></div>
            <ul className="grid sm:grid-cols-2">{why.map(([Icon, title, text], i) => <li key={title} className={cn('p-6 md:p-8', i % 2 === 0 && 'sm:border-r sm:border-outline-variant', i < 2 && 'sm:border-b sm:border-outline-variant', i < 3 && 'max-sm:border-b max-sm:border-outline-variant')}><span className="inline-flex size-11 items-center justify-center rounded-lg border border-outline-variant text-primary"><Icon aria-hidden className="size-5" /></span><h3 className="mt-4 text-base font-bold"><Tx>{title}</Tx></h3><p className="mt-1.5 text-ink-variant"><Tx>{text}</Tx></p></li>)}</ul>
          </div>
        </section>

        <section id="trainings" className="scroll-mt-24 border-t border-outline-variant py-14 md:py-20">
          <Heading title="Upcoming training" sub="Choose a topic or search for what you need." />
          <form onSubmit={e => e.preventDefault()} className="mx-auto mt-6 flex max-w-2xl items-center gap-2 rounded-xl border border-field bg-surface p-1.5 focus-within:border-primary focus-within:ring-4 focus-within:ring-primary/15">
            <Search aria-hidden className="ml-2 size-4.5 shrink-0 text-primary" /><input value={q} onChange={e => setQ(e.target.value)} aria-label="Search trainings" placeholder="Search by topic, skill or location" className="h-10 min-w-0 flex-1 bg-transparent px-1 outline-none" />
            <button className="h-10 rounded-lg bg-primary px-5 text-sm font-semibold text-on-primary hover:brightness-110">{t('btn.search', 'Search')}</button>
          </form>
          <div className="no-scrollbar -mx-4 mt-4 flex gap-2 overflow-x-auto px-4 md:mx-0 md:flex-wrap md:justify-center md:px-0">{cats.map(c => { const Icon = categoryIcon(c.name); const on = cat === c.id; return <button key={c.id} aria-pressed={on} onClick={() => setCat(on ? '' : c.id)} className={cn('flex h-10 shrink-0 items-center gap-2 rounded-lg border px-3.5 text-sm font-semibold transition-colors', on ? 'border-primary bg-primary text-on-primary' : 'border-outline-variant bg-surface text-ink-variant hover:border-primary hover:text-primary')}><Icon aria-hidden className="size-4" />{c.name}</button>; })}</div>
          {shown.length === 0 ? <Empty title="No results" sub="Try another word." /> : (
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{shown.map(x => <TrainingCard key={x.id} t={x} href={`/t/${x.slug}`} />)}</div>)}
          <div className="mt-8 text-center"><button onClick={() => { setAll(!all); setCat(''); }} className="h-11 rounded-lg border border-field bg-surface px-6 text-sm font-semibold hover:border-primary hover:text-primary"><Tx>{all ? 'Show less' : 'Full catalog'}</Tx></button></div>
        </section>

        <section id="how" className="scroll-mt-24 border-t border-outline-variant py-14 md:py-20">
          <Heading title={t('home.how', 'How it works')} sub="Three steps from choosing a training to your certificate." />
          <ol className="mt-8 grid gap-5 md:grid-cols-3">
            {steps.map(([Icon, title, text], i) => <li key={title} className="reveal lift overflow-hidden rounded-2xl border border-outline-variant bg-surface">
              <div className="flex h-36 items-center justify-center border-b border-outline-variant bg-surface-low"><span className="inline-flex size-16 items-center justify-center rounded-2xl border border-outline-variant bg-surface text-primary shadow-card"><Icon aria-hidden className="size-8" strokeWidth={1.6} /></span></div>
              <div className="p-6"><span className="inline-block rounded-md bg-primary px-2.5 py-0.5 text-[13px] font-semibold text-on-primary"><Tx>{"Step"}</Tx> {i + 1}</span><h3 className="mt-3 text-base font-bold">{title}</h3><p className="mt-1.5 text-ink-variant">{text}</p></div>
            </li>)}
          </ol>
        </section>
      </div>

      <section className="bg-[#0a6cd6] text-[#fff]">
        <ul className="mx-auto grid max-w-[1200px] grid-cols-2 gap-px px-4 py-10 md:grid-cols-4 md:px-8">{stats.map(([Icon, n, label]) => <li key={label} className="border-white/25 p-4 md:border-l md:first:border-l-0"><Icon aria-hidden className="size-6 opacity-80" /><p className="num mt-3 text-[28px] font-bold leading-10"><CountUp value={n} /></p><p className="mt-1 text-[#dcecff]"><Tx>{label}</Tx></p></li>)}</ul>
      </section>

      <div className="mx-auto max-w-[1200px] px-4 py-14 md:px-8 md:py-20">
        <section className="flex flex-col items-start justify-between gap-6 rounded-2xl border border-outline-variant bg-primary-container p-7 md:flex-row md:items-center md:p-10">
          <div className="min-w-0"><h2 className="text-xl font-bold md:text-[24px] md:leading-10"><Tx>{"Ready to grow your team?"}</Tx></h2><p className="mt-2 max-w-xl text-ink-variant"><Tx>{"Register one person or a whole team, pay once and follow every step online."}</Tx></p></div>
          <Link href={me ? (me.role === 'admin' ? '/admin' : '/app') : '/signup'} className="inline-flex h-12 shrink-0 items-center gap-2 rounded-lg bg-primary px-6 text-sm font-semibold text-on-primary hover:brightness-110"><Tx>{"Get started"}</Tx><ArrowRight aria-hidden className="size-4" /></Link>
        </section>
      </div>
    </>
  );
}

function Heading({ title, sub }: { title: string; sub: string }) {
  return <div className="mx-auto max-w-2xl text-center"><h2 className="text-[24px] font-bold leading-9 md:text-[28px] md:leading-[36px]"><Tx>{title}</Tx></h2><p className="mt-2 text-ink-variant md:text-sm"><Tx>{sub}</Tx></p></div>;
}
