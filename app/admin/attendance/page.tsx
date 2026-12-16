'use client';
import { useMemo, useState } from 'react';
import { useApp } from '@/lib/providers';
import { approvedUsers, completionOf, logAudit } from '@/lib/logic';
import { fdate } from '@/lib/format';
import { Badge, Banner, Button, Card, Empty, Input, LinkButton, PageHeader, Segmented, Select } from '@/components/ui';
import { TrainingSelect, downloadCsv } from '@/components/admin';

export default function Attendance() {
  const { data, me, update, toast } = useApp();
  const first = data.trainings.find(t => t.status === 'open' && t.sessions.length && new Date(t.startDate) < new Date('2026-12-16'))?.id ?? data.trainings.find(t => t.sessions.length && t.status !== 'draft')?.id ?? '';
  const [tid, setTid] = useState(first); const [view, setView] = useState<'attendance' | 'grades'>('attendance'); const [sn, setSn] = useState(1);
  const t = data.trainings.find(x => x.id === tid); const users = useMemo(() => tid ? approvedUsers(data, tid) : [], [data, tid]);
  const [draft, setDraft] = useState<Record<string, boolean>>({}); const [dirty, setDirty] = useState(false);
  const key = (u: string, s: number) => `${tid}:${u}:${s}`;
  const present = (u: string) => draft[key(u, sn)] ?? data.attendance[key(u, sn)] ?? false;
  const setP = (u: string, v: boolean) => { setDraft({ ...draft, [key(u, sn)]: v }); setDirty(true); };
  const ses = t?.sessions.find(x => x.no === sn);
  const count = users.filter(u => present(u.id)).length;
  const save = () => { update(d => { Object.entries(draft).forEach(([k, v]) => { d.attendance[k] = v; }); logAudit(d, me!.name, 'attendance.saved', `${t!.title} · Session ${sn}`, `${count}/${users.length} present`); }); setDraft({}); setDirty(false); toast('Attendance saved'); };
  const assessments = useMemo(() => [...new Set(data.grades.filter(g => g.trainingId === tid).map(g => g.assessment))], [data.grades, tid]);
  const [newA, setNewA] = useState('');
  const grade = (u: string, a: string) => data.grades.find(g => g.trainingId === tid && g.userId === u && g.assessment === a);
  const setGrade = (u: string, a: string, v: string, max: number) => update(d => { const n = v === '' ? null : Math.min(max, Math.max(0, Number(v))); const i = d.grades.findIndex(g => g.trainingId === tid && g.userId === u && g.assessment === a); if (n === null || isNaN(n)) { if (i >= 0) d.grades.splice(i, 1); return; } if (i >= 0) d.grades[i].score = n; else d.grades.push({ trainingId: tid, userId: u, assessment: a, score: n, max }); });
  return (
    <div>
      <PageHeader title="Attendance & grades" sub="Track learner attendance and record training assessment grades." />
      <div className="grid gap-3 md:grid-cols-2">
        <div><p className="eyebrow mb-1.5">Training</p><TrainingSelect value={tid} onChange={v => { setTid(v); setSn(1); setDraft({}); setDirty(false); }} filter={x => x.sessions.length > 0} /></div>
        <div><p className="eyebrow mb-1.5">Session</p><Select aria-label="Session" value={sn} onChange={e => setSn(Number(e.target.value))}>{t?.sessions.map(x => <option key={x.id} value={x.no}>Session {x.no} · {fdate(x.date)}</option>)}</Select></div>
      </div>
      <Segmented className="mt-3 w-full md:w-72" value={view} onChange={setView} options={[{ value: 'attendance', label: 'Attendance' }, { value: 'grades', label: 'Grades' }]} />
      {!t || users.length === 0 ? <Card className="mt-4"><Empty title="No approved trainees yet" sub="Approved registrations for this training appear here." /></Card> : view === 'attendance' ? (
        <div className="mt-4 space-y-4">
          <Card>
            <div className="flex items-start justify-between gap-3"><h2 className="min-w-0 text-base font-bold">{ses?.topic || 'Session overview'}</h2><Badge tone={ses && ses.date >= '2026-12-16' ? 'ok' : 'info'}>{ses && ses.date >= '2026-12-16' ? 'Scheduled' : 'Held'}</Badge></div>
            <p className="num mt-1.5 text-ink-variant">{users.length} enrolled · {count} present · {users.length - count} absent</p>
            <p className="mt-1 text-ink-variant">{data.trainers.find(x => x.id === ses?.trainerId)?.name ?? 'Trainer to be confirmed'} / {ses?.venue || t.venue}</p>
          </Card>
          <Card>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2"><h2 className="text-lg font-bold">Trainee roster</h2>
              <div className="flex gap-2"><Button size="sm" variant="secondary" onClick={() => { const d: Record<string, boolean> = { ...draft }; users.forEach(u => { d[key(u.id, sn)] = true; }); setDraft(d); setDirty(true); }}>All present</Button>
                <Button size="sm" variant="secondary" onClick={() => { downloadCsv('attendance.csv', [['Trainee', 'Status', 'Grade', 'Completion'], ...users.map(u => { const c = completionOf(data, tid, u.id); return [u.name, present(u.id) ? 'Present' : 'Absent', c.score === null ? '' : c.score, c.reasons.length ? 'Incomplete' : 'Eligible']; })]); toast('CSV downloaded'); }}>Export CSV</Button></div></div>
            <div className="hidden grid-cols-[2fr_1fr_1fr_1fr] gap-3 rounded-md bg-surface-high px-3 py-2.5 md:grid">{['Trainee', 'Status', 'Grade', 'Completion'].map(h => <p key={h} className="eyebrow">{h}</p>)}</div>
            <ul>{users.map(u => { const c = completionOf(data, tid, u.id); const on = present(u.id); return <li key={u.id} className="grid grid-cols-[1fr_auto] items-center gap-x-3 gap-y-1 border-b border-outline-variant px-1 py-2 last:border-0 md:grid-cols-[2fr_1fr_1fr_1fr] md:px-3">
              <span className="truncate font-bold">{u.name}</span>
              <button onClick={() => setP(u.id, !on)} aria-pressed={on} aria-label={`${u.name}: ${on ? 'present' : 'absent'}. Change`} className="h-9 w-28 justify-self-end rounded-lg border border-outline-variant text-center hover:border-ink md:justify-self-start"><Badge tone={on ? 'ok' : 'bad'}>{on ? 'Present' : 'Absent'}</Badge></button>
              <span className="num text-ink-variant">{c.score === null ? '—' : `${c.score}%`}</span>
              <span className="text-right text-ink-variant md:text-left">{c.reasons.length ? 'Incomplete' : 'Eligible'}</span></li>; })}</ul>
          </Card>
          <div className="flex flex-wrap gap-2"><LinkButton href="/admin/certificates" variant="secondary">Certificates</LinkButton><Button disabled={!dirty} onClick={save}>Save attendance</Button></div>
        </div>
      ) : (
        <div className="mt-4 space-y-4">
          <div className="flex gap-2"><Input placeholder="New assessment, e.g. Midterm" value={newA} onChange={e => setNewA(e.target.value)} className="max-w-xs" /><p className="self-center text-[13px] text-ink-variant">Type a name, then enter a score in the new column.</p></div>
          {assessments.length === 0 && <Banner tone="info">No assessments yet. Add one above, then enter scores.</Banner>}
          <div className="overflow-x-auto rounded-xl border border-outline-variant bg-surface"><table className="w-full text-sm"><thead><tr className="bg-surface-low"><th className="px-4 py-2.5 text-left text-xs font-bold uppercase tracking-wide text-ink-variant">Trainee</th>{[...assessments, ...(newA.trim() && !assessments.includes(newA.trim()) ? [newA.trim()] : [])].map(a => <th key={a} className="px-3 py-2.5 text-left text-xs font-bold uppercase tracking-wide text-ink-variant">{a}</th>)}</tr></thead>
            <tbody className="divide-y divide-outline-variant/60">{users.map(u => <tr key={u.id}><td className="px-4 py-2 font-semibold whitespace-nowrap">{u.name}</td>{[...assessments, ...(newA.trim() && !assessments.includes(newA.trim()) ? [newA.trim()] : [])].map(a => { const g = grade(u.id, a); const max = data.grades.find(x => x.trainingId === tid && x.assessment === a)?.max ?? 100; return <td key={a} className="px-3 py-2"><div className="flex items-center gap-1.5"><Input aria-label={`${a} for ${u.name}`} className="num h-10 w-20" inputMode="numeric" value={g?.score ?? ''} onChange={e => setGrade(u.id, a, e.target.value.replace(/\D/g, ''), max)} /><span className="num text-xs text-ink-variant">/{max}</span></div></td>; })}</tr>)}</tbody></table></div>
          <p className="text-[13px] text-ink-variant">Grades save as you type.</p>
          <Select className="hidden" aria-hidden><option /></Select>
        </div>)}
    </div>
  );
}
