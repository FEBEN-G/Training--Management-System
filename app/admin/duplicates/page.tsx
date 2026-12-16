'use client';
import { useMemo, useState } from 'react';
import { useApp } from '@/lib/providers';
import { findDuplicates, mergeUsers } from '@/lib/logic';
import type { DupPair } from '@/lib/logic';
import { fdate, phone as fmtPhone } from '@/lib/format';
import { Badge, Button, Card, Confirm, Empty, PageHeader, cn } from '@/components/ui';
import type { User } from '@/lib/types';

export default function Duplicates() {
  const { data, me, update, toast } = useApp();
  const pairs = useMemo(() => findDuplicates(data), [data]);
  const [choice, setChoice] = useState<Record<string, string>>({});
  const [sel, setSel] = useState<{ pair: DupPair; keep: string } | null>(null);
  const regCount = (id: string) => data.registrations.filter(r => r.userId === id).length;
  const code = (id: string) => 'DBH-TR-' + id.replace(/^u-?/, '').toUpperCase().padStart(4, '0');
  return (
    <div>
      <PageHeader title="Duplicate merge" sub="Compare suspected duplicates and choose which record to keep." />
      {pairs.length === 0 ? <Card><Empty title="No duplicates found" sub="We compare phone numbers, names and birth dates." /></Card> : (
        <ul className="space-y-8">{pairs.map(p => {
          const keepId = sel?.pair.key === p.key ? sel.keep : choice[p.key] ?? (p.a.createdAt < p.b.createdAt ? p.a.id : p.b.id);
          const pair: User[] = keepId === p.a.id ? [p.a, p.b] : [p.b, p.a];
          return (
            <li key={p.key}>
              <Card><div className="flex items-start justify-between gap-3"><h2 className="text-base font-bold">{p.score}% match</h2><Badge tone="warn">Duplicate</Badge></div><p className="mt-1 text-ink-variant">{p.reasons.join(' · ')}. Only merge if both records belong to the same person.</p></Card>
              <div className="mt-4 grid gap-4 md:grid-cols-2">{pair.map((u, i) => (
                <Card key={u.id} className={cn(i === 0 && '!border-ink')}>
                  <p className="eyebrow">{i === 0 ? 'Main account' : 'Duplicate'}</p>
                  <h3 className="mt-3 text-xl font-bold">{u.name}</h3>
                  <p className="num mt-1 border-b border-outline-variant pb-3 text-[13px] text-ink-variant">{code(u.id)}</p>
                  <p className="mt-3 break-all text-ink-variant">{u.email}</p><p className="num mt-1.5 text-ink-variant">{fmtPhone(u.phone)}</p><p className="mt-1.5 text-[13px] text-ink-variant">Joined {fdate(u.createdAt)} · {regCount(u.id)} registration(s)</p>
                  <Button size="sm" className="mt-3" variant={i === 0 ? 'primary' : 'secondary'} aria-pressed={i === 0} onClick={() => setChoice({ ...choice, [p.key]: u.id })}>{i === 0 ? 'Keep as primary' : 'Make primary'}</Button>
                </Card>))}</div>
              <Card className="mt-4"><p className="eyebrow">Merge summary</p><p className="mt-1.5 text-ink-variant">Registrations and certificates are retained on the primary record. The duplicate account is archived and this decision is written to the audit log.</p></Card>
              <div className="mt-4 flex flex-wrap gap-2"><Button variant="secondary" onClick={() => { update(d => { d.dismissedDuplicates.push(p.key); }); toast('Marked as different people', 'info'); }}>Not the same person</Button>
                <Button onClick={() => setSel({ pair: p, keep: keepId })}>Confirm merge</Button></div>
            </li>); })}</ul>)}
      <Confirm open={!!sel} onClose={() => setSel(null)} title="Merge these profiles?" confirmLabel="Merge" danger
        body={sel && <>All registrations, attendance, grades and certificates move to <b>{data.users.find(u => u.id === sel.keep)?.name}</b> ({data.users.find(u => u.id === sel.keep)?.email}). The other email stays as a sign-in alias. This is recorded in the audit log and cannot be undone.</>}
        onConfirm={() => { if (!sel) return; const drop = sel.pair.a.id === sel.keep ? sel.pair.b.id : sel.pair.a.id; update(d => mergeUsers(d, sel.keep, drop, me!.name)); toast('Profiles merged'); setSel(null); }} />
    </div>
  );
}
