'use client';
import Link from 'next/link';
import { useState } from 'react';
import { useApp } from '@/lib/providers';
import { flagsFor, approvedUsers, findDuplicates, seatsPending, seatsTaken } from '@/lib/logic';
import { etb, fdate, hoursSince } from '@/lib/format';
import { Button, Card, LinkButton, Select, Stat, StatusBadge, Empty } from '@/components/ui';
import { HBars, downloadCsv } from '@/components/admin';
import { Cover } from '@/components/art';
import { ClipboardCheck, Download, Plus, TriangleAlert, UserPlus } from 'lucide-react';

const NOW = new Date('2026-12-16T09:00').getTime();
const DAY = 86400000;

export default function Dashboard() {
  const { data, me } = useApp();
  const [days, setDays] = useState(7);
  const regs = data.registrations;
  const size = (r: (typeof regs)[number]) => (r.type === 'group' ? r.participants.length || 1 : 1);
  const pending = regs.filter(r => r.status === 'pending').sort((a, b) => a.submittedAt.localeCompare(b.submittedAt));
  const approved = regs.filter(r => r.status === 'approved');
  const revenue = approved.reduce((n, r) => n + r.amountPaid, 0);
  const flagged = pending.filter(r => flagsFor(data, r).some(f => f.level !== 'info'));
  const open = data.trainings.filter(t => t.status === 'open');
  const booked = open.reduce((n, t) => n + seatsTaken(data, t.id), 0), seats = open.reduce((n, t) => n + t.capacity, 0);
  const trainees = data.users.filter(u => u.role === 'trainee' && u.active);
  const weekly = days > 30;
  const buckets = Array.from({ length: weekly ? 13 : days }, (_, i) => {
    const span = weekly ? 7 * DAY : DAY, n = weekly ? 13 : days;
    const end = new Date('2026-12-16T23:59').getTime() - (n - 1 - i) * span, start = end - span;
    const value = regs.filter(r => { const s = new Date(r.submittedAt).getTime(); return s > start && s <= end; }).reduce((v, r) => v + size(r), 0);
    return { value, label: weekly || days > 7 ? String(new Date(end).getDate()) : new Date(end).toLocaleDateString('en-GB', { weekday: 'short' }).slice(0, 2) };
  });
  const max = Math.max(1, ...buckets.map(b => b.value));
  const src: Record<string, number> = {}; regs.forEach(r => { src[r.source] = (src[r.source] || 0) + 1; });
  const areas: Record<string, number> = {}; trainees.forEach(u => { areas[u.region] = (areas[u.region] || 0) + 1; });
  return (
    <div>
      <div className="relative mb-6 overflow-hidden rounded-2xl bg-gradient-to-br from-[#4c77bb] to-[#16294d] p-5 text-[#fff] shadow-lift md:p-8">
        <span aria-hidden className="absolute -right-10 -top-16 size-56 rounded-full bg-white/10" /><span aria-hidden className="absolute bottom-6 right-10 hidden h-2.5 w-40 rounded bg-white/25 md:block" /><span aria-hidden className="absolute bottom-11 right-24 hidden h-2.5 w-40 rounded bg-white/15 md:block" />
        <div className="relative">
          <p className="text-xs font-bold text-[#dbe7ff]">Hello, {me?.name.split(' ')[0]}</p>
          <h1 className="mt-1 text-2xl font-extrabold md:text-[32px] md:leading-10">Dashboard</h1>
          <p className="mt-2 text-[#dbe7ff]">{pending.length ? `${pending.length} registration${pending.length === 1 ? ' is' : 's are'} waiting for your decision.` : 'Every registration has a decision. Nice work.'}</p>
          <div className="mt-5 flex flex-wrap gap-2">{([[ClipboardCheck, '/admin/review', 'Review requests', true], [Plus, '/admin/trainings/new', 'New training', false], [UserPlus, '/admin/register', 'Register someone', false]] as const).map(([I, href, label, solid]) => <Link key={href} href={href} className={`inline-flex h-10 items-center gap-2 rounded-lg px-3.5 text-xs font-bold transition hover:-translate-y-0.5 ${solid ? 'bg-[#fff] text-[#16294d]' : 'bg-white/15 hover:bg-white/25'}`}><I aria-hidden className="size-4" />{label}</Link>)}</div>
        </div>
      </div>
      <div className="mb-5 flex items-center justify-between gap-3">
        <p className="eyebrow">December 2026</p>
        <div className="w-40 shrink-0"><Select aria-label="Time range" value={days} onChange={e => setDays(Number(e.target.value))}><option value={7}>Last 7 days</option><option value={30}>Last 30 days</option><option value={90}>Last 90 days</option></Select></div>
      </div>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Applications" value={regs.length} sub={`${trainees.length} trainees`} />
        <Stat href="/admin/review" label="Pending" value={pending.length} sub={`${pending.filter(r => hoursSince(r.submittedAt, NOW) > 24).length} older than 24 hours`} />
        <Stat label="Approved" value={approved.length} sub={`${etb(revenue)} confirmed`} />
        <Stat href="/admin/trainings" label="Seats booked" value={`${booked} / ${seats}`} sub={`${Math.round((booked / Math.max(1, seats)) * 100)}% filled`} />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <Card className="min-w-0">
          <div className="flex items-center justify-between gap-3"><h2 className="text-lg font-bold">Registration trend</h2><p className="eyebrow">■ Applications</p></div>
          <p className="mt-1 text-[11px] text-ink-variant">{weekly ? 'Weekly' : 'Daily'} submissions · last {days} days</p>
          <div className="mt-4 flex h-40 items-end gap-[2px] sm:gap-2" role="img" aria-label={`Submissions over the last ${days} days: ${buckets.map(b => b.value).join(', ')}`}>
            {buckets.map((b, i) => <div key={i} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1">
              {days <= 7 && <span className="num text-[10px] font-bold">{b.value}</span>}
              <div title={`${b.value}`} className={`grow-y w-full max-w-10 rounded-t-md transition-[filter] hover:brightness-125 ${i === buckets.length - 1 ? 'bg-primary' : 'bg-brand/45'}`} style={{ height: `${Math.max(2, (b.value / max) * 75)}%` }} />
              <span className="text-[9px] font-bold uppercase">{days > 7 && !weekly && i % 5 !== 0 ? ' ' : b.label}</span>
            </div>)}
          </div>
        </Card>
        <Card className="min-w-0">
          <h2 className="text-lg font-bold">Seat allocation</h2>
          <div className="mt-3 space-y-4">{open.slice(0, 3).map(t => { const taken = seatsTaken(data, t.id), pend = seatsPending(data, t.id), fill = Math.round((taken / t.capacity) * 10); return (
            <Link key={t.id} href={`/admin/trainings/${t.id}`} className="group flex gap-3">
              <Cover t={t} className="size-12 shrink-0 rounded-lg" iconSize="size-4" /><div className="min-w-0 flex-1">
              <p className="truncate font-bold group-hover:text-primary">{t.title}</p>
              <p className="num text-ink-variant">{taken} of {t.capacity} seats booked{pend ? ` · ${pend} pending` : ''}</p>
              <span className="mt-1.5 flex gap-0.5" aria-hidden>{Array.from({ length: 10 }, (_, i) => <span key={i} className={`grow-x h-2 flex-1 rounded-sm ${i < fill ? 'bg-primary' : 'bg-surface-high'}`} />)}</span>
              <p className="eyebrow mt-1">Starts {fdate(t.startDate)}</p></div></Link>); })}</div>
          <LinkButton href="/admin/attendance" variant="secondary" size="sm" className="mt-4">View attendance</LinkButton>
        </Card>
      </div>

      <Card className="mt-6">
        <div className="mb-3 flex items-center justify-between gap-3"><h2 className="text-lg font-bold">Waiting for review</h2><LinkButton href="/admin/review" variant="secondary" size="sm">View queue</LinkButton></div>
        {pending.length === 0 ? <Empty title="All caught up" sub="No registrations are waiting for review." /> : (<>
          <div className="hidden rounded-lg bg-surface-high px-3.5 py-2.5 md:grid md:grid-cols-[2fr_1.5fr_1.2fr_1fr] md:gap-3"><p className="eyebrow">Applicant</p><p className="eyebrow">Reference</p><p className="eyebrow">Submitted</p><p className="eyebrow">Status</p></div>
          <ul>{pending.slice(0, 5).map(r => { const u = data.users.find(x => x.id === r.userId)!, tr = data.trainings.find(x => x.id === r.trainingId)!; return (
            <li key={r.id} className="border-b border-outline-variant last:border-0"><Link href={`/admin/review/${r.id}`} className="grid grid-cols-[1fr_auto] items-center gap-x-3 gap-y-1 px-1 py-3 hover:bg-surface-low md:grid-cols-[2fr_1.5fr_1.2fr_1fr] md:px-3.5">
              <span className="min-w-0"><span className="block truncate font-bold">{r.type === 'group' ? r.groupName : u.name}</span><span className="block truncate text-[11px] text-ink-variant">{tr.title}</span></span>
              <span className="num hidden truncate text-ink-variant md:block">{r.reference || '—'}</span>
              <span className="num hidden text-ink-variant md:block">{fdate(r.submittedAt)}</span>
              <StatusBadge status={r.status} /></Link></li>); })}</ul></>)}
        {flagged.length > 0 && <p className="mt-3 rounded-lg border border-warning px-3 py-2.5"><b>{flagged.length}</b> pending with warnings: duplicate references or amount differences.</p>}
      </Card>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <Card><h3 className="mb-4 text-base font-bold">Where trainees come from</h3><HBars items={Object.entries(src).sort((a, b) => b[1] - a[1]).map(([label, value]) => ({ label, value }))} color="bg-primary" /></Card>
        <Card><h3 className="mb-4 text-base font-bold">Trainees by region</h3><HBars items={Object.entries(areas).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([label, value]) => ({ label, value }))} color="bg-primary" /></Card>
      </div>

      <Insights />

      <Card pad={false} className="mt-6"><h2 className="border-b border-outline-variant px-4 py-3 text-base font-bold">Recent decisions</h2><ul className="divide-y divide-outline-variant">{data.audit.slice(0, 4).map(a => <li key={a.id} className="flex items-center justify-between gap-3 px-4 py-3"><div className="min-w-0"><p className="truncate font-bold">{a.target}</p><p className="text-[11px] text-ink-variant">{a.action.replace('.', ' ')} · {a.actor}</p></div><span className="shrink-0 text-[11px] text-ink-variant">{fdate(a.time)}</span></li>)}</ul></Card>
    </div>
  );
}

function Insights() {
  const { data, toast } = useApp();
  const regs = data.registrations;
  const trainees = data.users.filter(u => u.role === 'trainee' && u.active);
  const count = (keys: string[]) => { const m: Record<string, number> = {}; keys.forEach(k => { m[k] = (m[k] || 0) + 1; }); return Object.entries(m).sort((a, b) => b[1] - a[1]).map(([label, value]) => ({ label, value })); };
  const age = (b: string) => { if (!b) return 'Not given'; const n = 2026 - Number(b.slice(0, 4)); return n < 25 ? 'Under 25' : n < 35 ? '25 to 34' : n < 45 ? '35 to 44' : '45 and over'; };
  const pct = (a: number, b: number) => b ? `${Math.round(a / b * 100)}%` : '—';
  const approved = regs.filter(r => r.status === 'approved').length, rejected = regs.filter(r => r.status === 'rejected').length;
  const reviewed = regs.filter(r => r.reviewedAt);
  const hours = reviewed.length ? Math.round(reviewed.reduce((n, r) => n + Math.max(0, new Date(r.reviewedAt!).getTime() - new Date(r.submittedAt).getTime()), 0) / reviewed.length / 3600000) : 0;
  const fixed = regs.filter(r => r.status === 'correction' || r.resubmissions > 0).length;
  const marks = Object.values(data.attendance); const gradeMax = data.grades.reduce((n, g) => n + g.max, 0);
  const low = data.trainings.flatMap(t => approvedUsers(data, t.id).map(u => { const m = t.sessions.map(s => data.attendance[`${t.id}:${u.id}:${s.no}`]).filter(x => x !== undefined); return m.length >= 3 && m.filter(Boolean).length / m.length < 0.6 ? { href: `/admin/trainees/${u.id}`, text: `${u.name} has low attendance in ${t.title}` } : null; })).filter(x => !!x);
  const refs = count(regs.filter(r => r.status !== 'cancelled' && r.reference && r.reference !== 'UNPAID').map(r => r.reference.toUpperCase())).filter(x => x.value > 1);
  const late = regs.filter(r => r.status === 'pending' && hoursSince(r.submittedAt, NOW) > 24).length;
  const dups = findDuplicates(data).length;
  const attention = [
    ...(late ? [{ href: '/admin/review', text: `${late} registration(s) have waited more than 24 hours` }] : []),
    ...refs.map(x => ({ href: `/admin/review?status=all&q=${x.label}`, text: `Reference ${x.label} is used ${x.value} times` })),
    ...(dups ? [{ href: '/admin/duplicates', text: `${dups} possible duplicate trainee(s)` }] : []),
    ...low,
  ];
  const exportRegs = () => { downloadCsv('registrations.csv', [['Sent', 'Name', 'Email', 'Phone', 'Training', 'Type', 'Participants', 'Status', 'Expected', 'Paid', 'Reference', 'Source'], ...regs.map(r => { const u = data.users.find(x => x.id === r.userId)!; return [fdate(r.submittedAt), r.groupName || u.name, u.email, u.phone, data.trainings.find(t => t.id === r.trainingId)!.title, r.type, r.participants.length || 1, r.status, r.expected, r.amountPaid, r.reference, r.source]; })]); toast('CSV downloaded'); };
  return (
    <>
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3"><h2 className="text-lg font-bold">How things are going</h2><Button size="sm" variant="secondary" icon={<Download className="size-4" />} onClick={exportRegs}>Export registrations</Button></div>
      <div className="mt-3 grid grid-cols-2 gap-3 lg:grid-cols-5">
        <Stat label="Approval rate" value={pct(approved, approved + rejected)} sub="Of decided registrations" />
        <Stat label="Review time" value={`${hours} h`} sub="Average wait for a decision" />
        <Stat label="Needed a fix" value={pct(fixed, regs.length)} sub="Of all registrations" />
        <Stat label="Attendance" value={pct(marks.filter(Boolean).length, marks.length)} sub="Present, all sessions" />
        <Stat label="Average score" value={pct(data.grades.reduce((n, g) => n + g.score, 0), gradeMax)} sub="Across assessments" />
      </div>
      <Card className="mt-4"><h3 className="text-base font-bold">Needs attention</h3>{attention.length === 0 ? <p className="mt-2 text-ink-variant">Nothing needs your attention.</p> : <ul className="mt-2 divide-y divide-outline-variant">{attention.slice(0, 8).map(a => <li key={a.text}><Link href={a.href} className="flex items-center justify-between gap-3 py-2.5 hover:underline"><span className="flex min-w-0 items-center gap-3"><span className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-warning-container text-warning"><TriangleAlert aria-hidden className="size-4" /></span>{a.text}</span><span aria-hidden>→</span></Link></li>)}</ul>}</Card>
      <div className="mt-4 grid gap-4 md:grid-cols-3">
        {[['Trainees by gender', count(trainees.map(u => u.gender || 'Not given'))], ['Trainees by age', count(trainees.map(u => age(u.birthDate)))], ['Trainees by education', count(trainees.map(u => u.education || 'Not given'))]].map(([title, items]) => <Card key={title as string}><h3 className="mb-4 text-base font-bold">{title as string}</h3><HBars items={items as { label: string; value: number }[]} /></Card>)}
      </div>
    </>
  );
}
