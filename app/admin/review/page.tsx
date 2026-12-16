'use client';
import { useUrlState } from '@/lib/url';
import { useMemo } from 'react';
import { ClipboardCheck, Clock, TriangleAlert } from 'lucide-react';
import { useApp } from '@/lib/providers';
import { flagsFor } from '@/lib/logic';
import { ago, etb, fdate } from '@/lib/format';
import { Avatar, Badge, Empty, LinkButton, PageHeader, Pager, SearchInput, Select, StatusBadge, usePaged } from '@/components/ui';
import { ResponsiveTable } from '@/components/admin';
import type { RegStatus } from '@/lib/types';

const NOW = new Date('2026-12-16T09:00').getTime();
export default function ReviewQueue() {
  const { data } = useApp();
  const [st, setSt] = useUrlState<'all' | RegStatus>('status', 'pending'); const [q, setQ] = useUrlState('q', ''); const [tr, setTr] = useUrlState('training', 'all'); const [sort, setSort] = useUrlState('sort', 'old');
  const [cat, setCat] = useUrlState('category', 'all'); const [kind, setKind] = useUrlState('type', 'all');
  const rows = useMemo(() => {
    let l = data.registrations.filter(r => (st === 'all' || r.status === st) && (tr === 'all' || r.trainingId === tr) && (kind === 'all' || r.type === kind) && (cat === 'all' || data.trainings.find(t => t.id === r.trainingId)?.categoryId === cat));
    if (q) l = l.filter(r => { const u = data.users.find(x => x.id === r.userId)!; return (u.name + u.email + u.phone + r.reference + (r.groupName || '') + r.participants.map(x => x.name + x.phone).join(' ')).toLowerCase().includes(q.toLowerCase()); });
    return [...l].sort((a, b) => sort === 'old' ? a.submittedAt.localeCompare(b.submittedAt) : b.submittedAt.localeCompare(a.submittedAt));
  }, [data, st, q, tr, sort, cat, kind]);
  const p = usePaged(rows, 10); const cnt = (s: RegStatus) => data.registrations.filter(r => r.status === s).length;
  const who = (r: typeof rows[number]) => r.type === 'group' ? r.groupName! : data.users.find(x => x.id === r.userId)!.name;
  const tt = (r: typeof rows[number]) => data.trainings.find(x => x.id === r.trainingId)!.title;
  const flags = (r: typeof rows[number]) => flagsFor(data, r).filter(f => f.level !== 'info');
  const waiting = (r: typeof rows[number]) => r.status === 'pending' ? <span className={`inline-flex items-center gap-1 ${(NOW - new Date(r.submittedAt).getTime()) > 864e5 ? 'font-bold text-warning' : 'text-ink-variant'}`}><Clock className="size-3.5" />{ago(r.submittedAt, NOW)}</span> : <span className="text-ink-variant">{fdate(r.reviewedAt || r.submittedAt)}</span>;
  return (
    <div>
      <PageHeader title="Registrations to review" sub="Review trainee submissions and verify payment evidence." />
      <div className="grid gap-3 md:grid-cols-3">
        <div><p className="eyebrow mb-1.5">Search</p><SearchInput value={q} onChange={v => { setQ(v); p.setPage(1); }} placeholder="Trainee or reference" /></div>
        <div><p className="eyebrow mb-1.5">Status</p><Select aria-label="Status" value={st} onChange={e => { setSt(e.target.value as 'all' | RegStatus); p.setPage(1); }}><option value="pending">Pending ({cnt('pending')})</option><option value="correction">Fix requested ({cnt('correction')})</option><option value="approved">Approved ({cnt('approved')})</option><option value="rejected">Rejected ({cnt('rejected')})</option><option value="all">All statuses</option></Select></div>
        <div><p className="eyebrow mb-1.5">Training</p><Select aria-label="Training" value={tr} onChange={e => { setTr(e.target.value); p.setPage(1); }}><option value="all">All trainings</option>{data.trainings.filter(t => t.status !== 'draft').map(t => <option key={t.id} value={t.id}>{t.title}</option>)}</Select></div>
      </div>
      <div className="mt-3 grid gap-3 md:grid-cols-3">
        <Select aria-label="Category" value={cat} onChange={e => { setCat(e.target.value); p.setPage(1); }}><option value="all">All categories</option>{data.categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</Select>
        <Select aria-label="Registration type" value={kind} onChange={e => { setKind(e.target.value); p.setPage(1); }}><option value="all">Individual and group</option><option value="individual">Individual</option><option value="group">Group</option></Select>
      </div>
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2"><p className="eyebrow">{rows.length} {rows.length === 1 ? 'registration' : 'registrations'} ·</p><button onClick={() => setSort(sort === 'old' ? 'new' : 'old')} className="eyebrow hover:underline">{sort === 'old' ? 'Oldest first' : 'Newest first'}</button></div>
        <LinkButton href="/admin/register">+ Register someone</LinkButton>
      </div>
      <div className="mt-4">
        <ResponsiveTable rows={p.slice} href={r => `/admin/review/${r.id}`}
          empty={<div className="rounded-xl border border-outline-variant bg-surface"><Empty icon={<ClipboardCheck className="size-8" />} title={st === 'pending' && !q ? 'All caught up' : 'No registrations found'} sub={st === 'pending' && !q ? 'Nothing is waiting for review.' : 'Try another filter or search.'} /></div>}
          cols={[
            { key: 'who', label: 'Applicant', render: r => <div><p className="font-bold">{who(r)}{r.type === 'group' ? ` · ${r.participants.length} people` : ''}</p><p className="text-[11px] text-ink-variant">{tt(r)} · {etb(r.amountPaid)}</p></div> },
            { key: 'ref', label: 'Reference', render: r => <span className="num text-ink-variant">{r.reference}</span> },
            { key: 'w', label: 'Submitted', render: r => <div><p className="num text-ink-variant">{fdate(r.submittedAt)}</p>{r.status === 'pending' && waiting(r)}</div> },
            { key: 's', label: 'Status', render: r => <div className="flex flex-wrap items-center gap-2"><StatusBadge status={r.status} />{flags(r).length > 0 && <Badge tone={flags(r).some(x => x.level === 'error') ? 'bad' : 'warn'}>Flagged</Badge>}</div> },
          ]}
          card={r => <div><div className="flex items-start justify-between gap-2"><div className="flex min-w-0 items-center gap-3"><Avatar name={who(r)} size={40} /><div className="min-w-0"><p className="truncate font-bold">{who(r)}</p><p className="truncate text-[13px] text-ink-variant">{tt(r)}</p></div></div><StatusBadge status={r.status} /></div>
            <div className="mt-3 flex items-center justify-between text-[13px]"><span className="num font-semibold">{etb(r.amountPaid)}{r.type === 'group' ? ` · ${r.participants.length} people` : ''}</span><span className="flex items-center gap-2">{flags(r).length > 0 && <Badge tone={flags(r).some(x => x.level === 'error') ? 'bad' : 'warn'}><TriangleAlert className="size-3" />{flags(r).length}</Badge>}{waiting(r)}</span></div></div>} />
        <Pager {...p} />
      </div>
    </div>
  );
}
