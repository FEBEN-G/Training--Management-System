'use client';
import { Tx } from '@/components/tx';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import { useApp } from '@/lib/providers';
import { etb, fdate } from '@/lib/format';
import { Card, Chips, Empty, LinkButton, PageHeader, Pager, StatusBadge, usePaged } from '@/components/ui';
import type { Registration, RegStatus } from '@/lib/types';

export default function MyRegistrations() {
  const { data, me, t } = useApp();
  const [f, setF] = useState<'all' | RegStatus>('all');
  const mine = useMemo(() => data.registrations.filter(r => r.userId === me?.id).sort((a, b) => b.submittedAt.localeCompare(a.submittedAt)), [data.registrations, me]);
  const list = f === 'all' ? mine : mine.filter(r => r.status === f);
  const p = usePaged(list, 8);
  const count = (s: RegStatus) => mine.filter(r => r.status === s).length;
  return (
    <div>
      <PageHeader title={t('nav.registrations', 'My registrations')} sub="Follow every payment and approval in one place." actions={<LinkButton href="/app" variant="secondary">Find a training</LinkButton>} />
      {mine.length > 0 && <Chips value={f} onChange={v => { setF(v); p.setPage(1); }} options={[{ value: 'all', label: 'All', count: mine.length }, { value: 'pending', label: 'Pending', count: count('pending') }, { value: 'approved', label: 'Approved', count: count('approved') }, { value: 'correction', label: 'To fix', count: count('correction') }, { value: 'rejected', label: 'Rejected', count: count('rejected') }]} />}
      {mine.length === 0 ? <Empty title={t('empty.regs', 'No registrations yet')} sub="When you register for a training, you can follow its status here." action={<LinkButton href="/app">Browse trainings</LinkButton>} /> :
        list.length === 0 ? <Empty title="Nothing here" sub="No registrations match this filter." /> : (
          <>
            <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
              <div className="min-w-0">
                <ul className="space-y-4">{p.slice.map(r => { const tr = data.trainings.find(x => x.id === r.trainingId)!; return (
                  <li key={r.id} className="rounded-lg border border-outline-variant p-5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-3"><StatusBadge status={r.status} />{r.type === 'group' && <span className="eyebrow">Group · {r.participants.length}</span>}</div>
                        <p className="mt-3 text-[15px] font-bold">{tr.title}</p>
                        <p className="num mt-0.5 text-ink-variant">{fdate(tr.startDate)} · {etb(r.amountPaid)} · sent {fdate(r.submittedAt)}</p>
                      </div>
                      <Link href={`/app/registrations/${r.id}`} aria-label={`Open registration for ${tr.title}`} className="shrink-0 px-2 text-base font-bold">→</Link>
                    </div>
                    {r.status === 'correction' && <><p className="mt-2 text-ink-variant">{r.adminNote}</p><LinkButton href={`/app/registrations/${r.id}`} variant="secondary" className="mt-3">Fix & resubmit →</LinkButton></>}
                  </li>); })}</ul>
                <Pager {...p} />
              </div>
              {p.slice[0] && <Timeline r={p.slice[0]} title={data.trainings.find(x => x.id === p.slice[0].trainingId)!.title} />}
            </div>
          </>)}
    </div>
  );
}

function Timeline({ r, title }: { r: Registration; title: string }) {
  const rows: [string, string][] = [['pending', `${fdate(r.submittedAt)} · Registration submitted.`]];
  if (r.status === 'pending') rows.push(['approved', 'Seat confirmed when payment is approved.']);
  else rows.push([r.status, r.adminNote || (r.status === 'approved' ? 'Your seat is confirmed.' : 'See the registration for details.')]);
  return (
    <Card className="hidden h-fit xl:block">
      <h2 className="text-lg font-bold"><Tx>{"Status timeline"}</Tx></h2><p className="mt-1 text-ink-variant">{title}</p>
      <ol className="mt-3">{rows.map(([st, text]) => <li key={st} className="border-t border-outline-variant py-3"><StatusBadge status={st} /><p className="mt-2 text-ink-variant">{text}</p></li>)}</ol>
    </Card>
  );
}
