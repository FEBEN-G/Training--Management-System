'use client';
import { Tx } from '@/components/tx';
import { useParams, useRouter } from 'next/navigation';
import { useState } from 'react';
import { useApp } from '@/lib/providers';
import { seatsLeft } from '@/lib/logic';
import { etb, fdate } from '@/lib/format';
import { Banner, Button, Card, KV, Modal, NotFound } from '@/components/ui';
import { Cover } from '@/components/art';
import { ScheduleList, ShareTools, TrainerList } from '@/components/training';

export default function PublicTraining() {
  const { slug } = useParams<{ slug: string }>(); const router = useRouter();
  const { data, me } = useApp(); const [share, setShare] = useState(false);
  const t = data.trainings.find(x => x.slug === slug && x.visibility !== 'draft');
  if (!t) return <div className="mx-auto max-w-[1200px] px-4"><NotFound what="training" href="/#trainings" label="See all trainings" /></div>;
  const left = seatsLeft(data, t); const cat = data.categories.find(c => c.id === t.categoryId)?.name;
  const trainers = data.trainers.filter(x => t.trainerIds.includes(x.id));
  const closed = t.status !== 'open' || left === 0 || new Date(t.deadline) < new Date('2026-12-16');
  const reason = t.status === 'completed' ? 'This training has finished.' : left === 0 ? 'All seats are taken.' : closed ? 'Registration has closed.' : '';
  const register = () => {
    const target = `/app/register/${t.slug}`;
    if (!me) router.push(`/signin?next=${encodeURIComponent(target)}`); else router.push(target);
  };
  return (
    <div className="pb-20">
      <div className="mx-auto max-w-[1376px] px-4 md:px-8">
        <Cover t={t} className="mt-5 h-44 w-full rounded-2xl md:h-64" iconSize="size-16" />
        <p className="pt-5 text-xs font-bold text-primary">{cat}</p>
        <section className="grid items-center gap-6 border-b border-outline-variant py-6 lg:grid-cols-[minmax(0,1fr)_344px] lg:py-8">
          <div className="min-w-0">
            <p className="eyebrow flex items-center gap-2"><span className={`size-1.5 rounded-full ${reason ? 'bg-warning' : 'bg-success'}`} />{reason ? 'Registration closed' : 'Registration open'}{t.visibility === 'link' ? ' · Invite only' : ''}</p>
            <h1 className="mt-3 text-[32px] leading-10 md:text-[48px] md:leading-[60px] lg:text-[60px] lg:leading-[72px] font-bold tracking-tight">{t.title}</h1>
            <p className="mt-3 max-w-3xl text-sm text-ink-variant">{t.description}</p>
          </div>
          <Card>
            <p className="eyebrow"><Tx>{"Course details"}</Tx></p>
            <dl className="mt-1"><KV label="Dates">{fdate(t.startDate)} – {fdate(t.endDate)}</KV><KV label="Format">{t.mode} · {t.venue}</KV><KV label="Fee" mono>{etb(t.fee)} per person</KV><KV label="Seats">{left} available of {t.capacity}</KV><KV label="Register by">{fdate(t.deadline)}</KV></dl>
            {reason ? <div className="mt-3"><Banner tone="warn">{reason}</Banner></div> : <Button size="lg" className="mt-3" onClick={register}>Register →</Button>}
            {!me && !reason && <p className="mt-2 text-[11px] text-ink-variant"><Tx>{"You will sign in or create an account first."}</Tx></p>}
          </Card>
        </section>

        <div className="grid items-start gap-4 py-8 lg:grid-cols-2">
          <Card><h2 className="mb-3 text-xl font-bold"><Tx>{"Schedule"}</Tx></h2><ScheduleList t={t} trainers={data.trainers} /></Card>
          <Card>
            <h2 className="text-xl font-bold"><Tx>{"Your trainers"}</Tx></h2>
            {trainers.length ? <div className="mt-3"><TrainerList trainers={trainers} /></div> : <p className="mt-3 text-ink-variant"><Tx>{"To be announced."}</Tx></p>}
            <Button variant="secondary" className="mt-4" onClick={() => setShare(true)}>Share this training</Button>
          </Card>
          <Card><h2 className="mt-2 text-xl font-bold"><Tx>{"What you will learn"}</Tx></h2>
            <ol className="mt-3 space-y-3">{t.outcomes.map((o, i) => <li key={o} className="flex gap-4"><span className="num">{i + 1}.</span><span>{o}</span></li>)}</ol></Card>
          <Card><h2 className="mt-2 text-xl font-bold"><Tx>{"Who it is for"}</Tx></h2><p className="mt-3">{t.audience}</p>
            {t.allowGroup && <p className="mt-3 text-ink-variant">Groups of {t.discountFrom} or more get {t.discountPct}% off.</p>}</Card>
        </div>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-outline-variant bg-surface px-4 py-3 pb-safe">
        <div className="mx-auto flex max-w-[1312px] items-center justify-between gap-3">
          <p className="num min-w-0 text-[13px] font-bold">{etb(t.fee)} <span className="text-ink-variant">per person</span></p>
          <Button size="lg" disabled={!!reason} onClick={register}>{reason ? 'Closed' : 'Register →'}</Button>
        </div>
      </div>
      <Modal open={share} onClose={() => setShare(false)} title="Share this training"><ShareTools t={t} /></Modal>
    </div>
  );
}
