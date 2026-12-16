'use client';
import { useMemo, useState } from 'react';
import { useApp } from '@/lib/providers';
import { fdate, ftime } from '@/lib/format';
import { Button, Card, Empty, PageHeader, Pager, SearchInput, Select, usePaged } from '@/components/ui';
import { ResponsiveTable, downloadCsv } from '@/components/admin';

const event = (a: string) => { const x = a.replace(/[._]/g, ' '); return x[0].toUpperCase() + x.slice(1); };
export default function Audit() {
  const { data } = useApp(); const [q, setQ] = useState(''); const [g, setG] = useState('all');
  const groups = ['registration', 'training', 'certificate', 'trainee', 'settings'];
  const rows = useMemo(() => data.audit.filter(a => (g === 'all' || a.action.startsWith(g)) && (!q || (a.target + a.detail + a.action + a.actor).toLowerCase().includes(q.toLowerCase()))), [data.audit, g, q]);
  const p = usePaged(rows, 12);
  return (
    <div>
      <PageHeader title="Activity history" sub="Browse a chronological record of changes to training, registrations, and certificates." />
      <div className="mt-5 grid gap-3 md:grid-cols-2">
        <div><p className="eyebrow mb-1.5">Search</p><SearchInput value={q} onChange={v => { setQ(v); p.setPage(1); }} placeholder="Actor, record or action" /></div>
        <div><p className="eyebrow mb-1.5">Filter</p><Select aria-label="Record type" value={g} onChange={e => { setG(e.target.value); p.setPage(1); }}><option value="all">All records</option>{groups.map(x => <option key={x} value={x}>{x[0].toUpperCase() + x.slice(1)}</option>)}</Select></div>
      </div>
      <div className="mt-4">
        <ResponsiveTable rows={p.slice} empty={<Card><Empty title="Nothing found" /></Card>}
          cols={[
            { key: 'a', label: 'Event', render: a => <div><p className="font-bold">{event(a.action)}</p>{a.detail && <p className="text-[11px] text-ink-variant">{a.detail}</p>}</div> },
            { key: 'who', label: 'Actor', render: a => <span className="text-ink-variant">{a.actor}</span> },
            { key: 'tg', label: 'Record', render: a => <span className="text-ink-variant">{a.target}</span> },
            { key: 't', label: 'Time', render: a => <span className="num whitespace-nowrap text-ink-variant">{fdate(a.time)} · {ftime(a.time)}</span> },
          ]}
          card={a => <div><p className="font-bold">{event(a.action)}</p><p className="mt-1 text-ink-variant">{a.target}</p>{a.detail && <p className="text-ink-variant">{a.detail}</p>}<p className="num mt-1 text-[11px] text-ink-variant">{a.actor} · {fdate(a.time)} · {ftime(a.time)}</p></div>} />
        <Button size="lg" className="mt-4" onClick={() => downloadCsv('audit-log.csv', [['Time', 'Actor', 'Action', 'Record', 'Detail'], ...rows.map(a => [a.time, a.actor, a.action, a.target, a.detail ?? ''])])}>Export history</Button>
        <Pager {...p} />
      </div>
    </div>
  );
}
