'use client';
import { Tx } from '@/components/tx';
import { useParams } from 'next/navigation';
import { useState } from 'react';
import { Download, FileText, Link2, Video } from 'lucide-react';
import { useApp } from '@/lib/providers';
import { seatsLeft } from '@/lib/logic';
import { etb, fdate } from '@/lib/format';
import { Banner, Button, Card, LinkButton, NotFound, StatusBadge, Tabs, Empty, KV, PageHeader } from '@/components/ui';
import { Cover } from '@/components/art';
import { Facts, ScheduleList, ShareButton, TrainerList } from '@/components/training';

export default function TraineeTraining() {
  const { slug } = useParams<{ slug: string }>(); const { data, me, toast, update } = useApp();
  const [tab, setTab] = useState('about');
  const t = data.trainings.find(x => x.slug === slug && x.visibility !== 'draft');
  if (!t) return <NotFound what="training" href="/app" label="Back to trainings" />;
  const mine = data.registrations.filter(r => r.trainingId === t.id && r.userId === me?.id && r.status !== 'cancelled' && r.status !== 'rejected');
  const reg = mine[0]; const approved = mine.find(r => r.status === 'approved');
  const left = seatsLeft(data, t);
  const closed = t.status !== 'open' || left === 0 || new Date(t.deadline) < new Date('2026-12-16');
  const trainers = data.trainers.filter(x => t.trainerIds.includes(x.id));
  const cat = data.categories.find(c => c.id === t.categoryId)?.name;
  const tabs = [{ id: 'about', label: 'About' }, { id: 'schedule', label: 'Schedule', badge: t.sessions.length }, { id: 'trainers', label: 'Trainers' }, ...(approved ? [{ id: 'materials', label: 'Materials', badge: t.materials.filter(m => m.visible).length }] : [])];
  return (
    <div className="pb-20 md:pb-0">
      <PageHeader back={{ href: '/app', label: 'Catalog' }} title={t.title} sub={t.description} />
      <Cover t={t} className="mb-5 h-36 w-full rounded-2xl md:h-52" iconSize="size-14" />
      <Tabs tabs={tabs} value={tab} onChange={setTab} />
      <div className="mt-5 grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="min-w-0">
          <div>
            {tab === 'about' && <Card>
              <h2 className="text-lg font-bold"><Tx>{"About this training"}</Tx></h2><p className="mt-3 text-sm">{t.description}</p>
              <p className="eyebrow mt-3 border-t border-outline-variant pt-3"><Tx>{"What you will learn"}</Tx></p>
              <ol className="mt-3 space-y-3">{t.outcomes.map((o, i) => <li key={o} className="flex gap-4"><span className="num">{i + 1}.</span><span>{o}</span></li>)}</ol>
              <p className="eyebrow mt-4 border-t border-outline-variant pt-3"><Tx>{"Who it is for"}</Tx></p><p className="mt-2">{t.audience}</p>
              {t.allowGroup && <p className="mt-3 text-ink-variant">Register {t.discountFrom}+ people together and save {t.discountPct}%.</p>}
              <div className="mt-4 border-t border-outline-variant pt-4"><Facts t={t} /></div></Card>}
            {tab === 'schedule' && <ScheduleList t={t} trainers={data.trainers} />}
            {tab === 'trainers' && (trainers.length ? <TrainerList trainers={trainers} /> : <Empty icon={<FileText className="size-8" />} title="Trainers to be announced" />)}
            {tab === 'materials' && (
              t.materials.filter(m => m.visible).length === 0 ? <Empty icon={<FileText className="size-8" />} title="No materials yet" sub="Your trainer will add slides and handouts as sessions happen." /> :
              <ul className="divide-y divide-outline-variant/70 rounded-xl border border-outline-variant bg-surface">{t.materials.filter(m => m.visible).map(m => (
                <li key={m.id} className="flex items-center gap-3 p-3.5"><span className="inline-flex size-10 shrink-0 items-center justify-center rounded-lg bg-surface-mid text-primary">{m.kind === 'link' ? <Video className="size-5" /> : <FileText className="size-5" />}</span>
                  <div className="min-w-0 flex-1"><p className="truncate font-semibold">{m.title}</p><p className="text-[15px] text-ink-variant">{m.sessionNo ? `Session ${m.sessionNo}` : 'Whole training'}{m.size ? ` · ${m.size}` : ''}</p></div>
                  <Button size="sm" variant="secondary" icon={m.kind === 'link' ? <Link2 className="size-4" /> : <Download className="size-4" />} onClick={() => { update(d => { const x = d.trainings.find(y => y.id === t.id)!.materials.find(y => y.id === m.id)!; x.downloads++; }); if (m.url) window.open(m.url, '_blank', 'noopener,noreferrer'); else toast(m.kind === 'link' ? 'No link was added yet' : 'File downloads start once the server is connected', 'info'); }}>{m.kind === 'link' ? 'Open' : 'Download'}</Button></li>))}</ul>
            )}
          </div>
        </div>
        <aside className="space-y-3 lg:sticky lg:top-24">
          <Card>
            <p className="eyebrow">{cat}</p><p className="mt-2 text-base font-bold">{t.title}</p>
            <dl className="mt-2"><KV label="Date">{fdate(t.startDate)}</KV><KV label="Venue">{t.venue}</KV><KV label="Fee" mono>{etb(t.fee)}</KV><KV label="Seats">{t.status === 'completed' ? 'Completed' : left === 0 ? 'Full' : `${left} of ${t.capacity}`}</KV></dl>
          </Card>
          {reg ? (<><Card className="flex items-center justify-between"><span className="text-ink-variant"><Tx>{"Your registration"}</Tx></span><StatusBadge status={reg.status} /></Card><LinkButton href={`/app/registrations/${reg.id}`} full size="lg">{reg.status === 'correction' ? 'Fix & resubmit →' : 'View registration →'}</LinkButton></>)
            : closed ? <Banner tone="warn">{t.status === 'completed' ? 'This training has finished.' : left === 0 ? 'All seats are taken.' : 'Registration has closed.'}</Banner>
            : <LinkButton href={`/app/register/${t.slug}`} full size="lg">Register →</LinkButton>}
          <ShareButton t={t} />
        </aside>
      </div>
      {!reg && !closed && <div className="fixed inset-x-0 bottom-16 z-20 border-t border-outline-variant bg-surface px-4 py-3 md:hidden"><LinkButton href={`/app/register/${t.slug}`} full size="lg">Register · {etb(t.fee)}</LinkButton></div>}
    </div>
  );
}
