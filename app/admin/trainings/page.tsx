'use client';
import { useUrlState } from '@/lib/url';
import { useMemo } from 'react';
import { Copy, GraduationCap, Plus } from 'lucide-react';
import { useApp } from '@/lib/providers';
import { logAudit, seatsPending, seatsTaken } from '@/lib/logic';
import { etb, fdate, slugify, uid } from '@/lib/format';
import { Badge, Button, Empty, LinkButton, PageHeader, Pager, Progress, SearchInput, Select, Stat, StatusBadge, usePaged } from '@/components/ui';
import { ResponsiveTable } from '@/components/admin';
import { Cover } from '@/components/art';
import type { TrainingStatus } from '@/lib/types';

export default function Trainings() {
  const { data, me, update, toast } = useApp();
  const [st, setSt] = useUrlState<'all' | TrainingStatus>('status', 'all'); const [q, setQ] = useUrlState('q', ''); const [order, setOrder] = useUrlState('sort', 'date'); const [cat, setCat] = useUrlState('category', 'all');
  const rows = useMemo(() => data.trainings.filter(t => (st === 'all' || t.status === st) && (cat === 'all' || t.categoryId === cat) && (!q || t.title.toLowerCase().includes(q.toLowerCase()))).sort((a, b) => order === 'title' ? a.title.localeCompare(b.title) : order === 'seats' ? seatsTaken(data, b.id) - seatsTaken(data, a.id) : b.startDate.localeCompare(a.startDate)), [data, st, q, cat, order]);
  const p = usePaged(rows, 10); const cnt = (s: TrainingStatus) => data.trainings.filter(t => t.status === s).length;
  const open = data.trainings.filter(t => t.status === 'open');
  const next = [...open].filter(t => t.startDate >= '2026-12-16').sort((a, b) => a.startDate.localeCompare(b.startDate))[0];
  const dup = (id: string) => update(d => { const o = d.trainings.find(t => t.id === id)!; const c = structuredClone(o); c.id = uid('t'); c.title = `${o.title} (copy)`; c.slug = slugify(c.title) + '-' + Math.random().toString(36).slice(2, 5); c.status = 'draft'; c.visibility = 'draft'; c.sessions = c.sessions.map(s => ({ ...s, id: uid('s') })); c.materials = []; c.sources = {}; c.surveyOpen = false; d.trainings.unshift(c); logAudit(d, me!.name, 'training.duplicated', o.title); toast('Copied as a draft. Update the dates.'); });
  const fill = (id: string, cap: number) => { const taken = seatsTaken(data, id); return <div className="min-w-28"><div className="mb-1 flex justify-between text-xs"><span className="num font-semibold">{taken}/{cap}</span>{seatsPending(data, id) > 0 && <span className="num text-ink-variant">+{seatsPending(data, id)} pending</span>}</div><Progress value={(taken / cap) * 100} tone={taken / cap > 0.85 ? 'warn' : 'primary'} label="Seats filled" /></div>; };
  return (
    <div>
      <PageHeader title="Trainings" sub="Maintain the training catalog, schedule cohorts, and publish new sessions." />
      <div className="grid gap-3 sm:grid-cols-3">
        <Stat label="Active cohorts" value={cnt('open')} sub={next ? `Next session · ${fdate(next.startDate)}` : 'Nothing scheduled'} />
        <Stat label="Enrolled" value={open.reduce((n, t) => n + seatsTaken(data, t.id), 0)} sub="Across published cohorts" />
        <Stat label="Open seats" value={open.reduce((n, t) => n + Math.max(0, t.capacity - seatsTaken(data, t.id)), 0)} sub="Available to register" />
      </div>
      <div className="mt-5 flex flex-wrap gap-2"><LinkButton href="/admin/trainings/new" size="lg" icon={<Plus className="size-4" />}>New training</LinkButton><LinkButton href="/#trainings" size="lg" variant="secondary">Public catalog</LinkButton></div>
      <div className="mt-5 grid gap-3 md:grid-cols-2">
        <div><p className="eyebrow mb-1.5">Search</p><SearchInput value={q} onChange={v => { setQ(v); p.setPage(1); }} placeholder="Search title" /></div>
        <div><p className="eyebrow mb-1.5">Filter</p><Select aria-label="Status" value={st} onChange={e => { setSt(e.target.value as 'all' | TrainingStatus); p.setPage(1); }}><option value="all">All statuses</option><option value="open">Open ({cnt('open')})</option><option value="draft">Draft ({cnt('draft')})</option><option value="closed">Closed ({cnt('closed')})</option><option value="completed">Completed ({cnt('completed')})</option></Select></div>
      </div>
      <div className="mt-3 grid gap-3 md:grid-cols-2">
        <Select aria-label="Category" value={cat} onChange={e => { setCat(e.target.value); p.setPage(1); }}><option value="all">All categories</option>{data.categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</Select>
        <Select aria-label="Sort by" value={order} onChange={e => setOrder(e.target.value)}><option value="date">Newest start date</option><option value="title">Title A–Z</option><option value="seats">Most seats taken</option></Select>
      </div>
      <div className="mt-4">
        <ResponsiveTable rows={p.slice} href={t => `/admin/trainings/${t.id}`}
          empty={<div className="rounded-xl border border-outline-variant bg-surface"><Empty icon={<GraduationCap className="size-8" />} title="No trainings" sub="Create your first training to start taking registrations." action={<LinkButton href="/admin/trainings/new">New training</LinkButton>} /></div>}
          cols={[
            { key: 't', label: 'Training', render: t => <div className="flex min-w-0 items-center gap-3"><Cover t={t} className="size-11 shrink-0 rounded-lg" iconSize="size-4" /><div className="min-w-0"><p className="line-clamp-1 font-bold">{t.title}</p><p className="text-xs text-ink-variant">{data.categories.find(c => c.id === t.categoryId)?.name} · {t.mode}</p></div></div> },
            { key: 'd', label: 'Schedule', render: t => <span className="whitespace-nowrap">{fdate(t.startDate)}</span> }, { key: 'f', label: 'Fee', render: t => <span className="num">{etb(t.fee)}</span> },
            { key: 'seats', label: 'Seats', render: t => fill(t.id, t.capacity) },
            { key: 's', label: 'Status', render: t => <div className="flex flex-wrap gap-1"><StatusBadge status={t.status} />{t.visibility === 'link' && <Badge>Link only</Badge>}</div> },
            { key: 'a', label: '', render: t => <Button size="sm" variant="ghost" icon={<Copy className="size-4" />} onClick={e => { e.stopPropagation(); dup(t.id); }}>Duplicate</Button> },
          ]}
          card={t => <div><Cover t={t} className="mb-3 h-24 w-full rounded-lg" iconSize="size-8" /><div className="flex items-start justify-between gap-2"><p className="font-bold leading-5">{t.title}</p><StatusBadge status={t.status} /></div><p className="mt-1 text-[13px] text-ink-variant">{fdate(t.startDate)} · <span className="num">{etb(t.fee)}</span>{t.visibility === 'link' ? ' · link only' : ''}</p><div className="mt-3">{fill(t.id, t.capacity)}</div></div>} />
        <Pager {...p} />
      </div>
    </div>
  );
}
