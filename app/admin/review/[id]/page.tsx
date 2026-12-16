'use client';
import { useParams, useRouter } from 'next/navigation';
import { useMemo, useState } from 'react';
import { TriangleAlert } from 'lucide-react';
import Link from 'next/link';
import { useApp } from '@/lib/providers';
import { decide, flagsFor, seatsLeft } from '@/lib/logic';
import { etb, fdate, phone as fmtPhone } from '@/lib/format';
import { Badge, Banner, Button, Card, Checkbox, Field, KV, LinkButton, Modal, NotFound, PageHeader, ReceiptView, StatusBadge, Textarea } from '@/components/ui';

const QUICK: Record<'correction' | 'rejected', string[]> = {
  correction: ['The receipt is blurry. Please upload a clearer photo or the PDF.', 'The reference number is not readable. Please enter it again.', 'The amount paid is less than the fee. Please pay the difference and upload that receipt too.', 'The receipt does not show the beneficiary account.'],
  rejected: ['We could not find this payment in our account.', 'This reference number belongs to another payment.', 'The training is full.', 'This registration is a duplicate of another one.'],
};

export default function ReviewDetail() {
  const { id } = useParams<{ id: string }>(); const router = useRouter();
  const { data, me, update, toast } = useApp();
  const r = data.registrations.find(x => x.id === id);
  const [view, setView] = useState(false);
  const [mode, setMode] = useState<null | 'approved' | 'correction' | 'rejected'>(null); const [reason, setReason] = useState(''); const [err, setErr] = useState('');
  const [pick, setPick] = useState<'correction' | 'rejected'>('correction');
  const [keep, setKeep] = useState<string[] | null>(null); const [redo, setRedo] = useState<string | null>(null);
  const queue = useMemo(() => data.registrations.filter(x => x.status === 'pending').sort((a, b) => a.submittedAt.localeCompare(b.submittedAt)), [data.registrations]);
  if (!r) return <NotFound what="registration" href="/admin/review" label="Registrations" />;
  const u = data.users.find(x => x.id === r.userId)!, t = data.trainings.find(x => x.id === r.trainingId)!;
  const flags = flagsFor(data, r); const idx = queue.findIndex(x => x.id === r.id); const nextId = queue.find(x => x.id !== r.id && queue.indexOf(x) > idx)?.id ?? queue.find(x => x.id !== r.id)?.id;
  const sel = keep ?? r.participants.map(p => p.id);
  const blockers = flags.filter(f => f.level === 'error');
  const ref = 'DBH-REG-' + r.id.replace(/^r-?/, '').toUpperCase().padStart(4, '0');
  const ask = (m: 'approved' | 'correction' | 'rejected') => {
    if (m !== 'approved' && reason.trim().length < 8) { setErr('Write a short reason first. The trainee will read it.'); setPick(m); return; }
    setErr(''); setMode(m);
  };
  const submit = () => {
    if (mode !== 'approved' && reason.trim().length < 8) { setErr('Write a short reason. The trainee will read it.'); return; }
    if (mode === 'approved' && full) { setErr(`Only ${seatsLeft(data, t)} seat(s) left. Raise the capacity first.`); return; }
    if (mode === 'approved' && r.type === 'group' && sel.length === 0) { setErr('Select at least one participant.'); return; }
    update(d => decide(d, r.id, mode!, reason.trim(), me!.name, mode === 'approved' ? sel : undefined));
    toast(mode === 'approved' ? 'Approved. Email and SMS sent.' : mode === 'rejected' ? 'Rejected. Email sent.' : 'Correction requested. Email sent.');
    setMode(null); setReason(''); setRedo(null);
    router.push(nextId ? `/admin/review/${nextId}` : '/admin/review');
  };
  const decided = r.status !== 'pending' && !(redo === r.id);
  const need = r.type === 'group' ? sel.length : 1;
  const full = r.status !== 'approved' && need > seatsLeft(data, t);
  return (
    <div>
      <PageHeader back={{ href: '/admin/review', label: 'Registrations' }} title={r.type === 'group' ? r.groupName! : u.name} sub={`${ref} · ${t.title}`}
        actions={<div className="flex items-center gap-3">{nextId && <Link href={`/admin/review/${nextId}`} className="inline-flex h-10 items-center rounded-lg border border-field px-3.5 text-sm font-semibold hover:border-primary hover:text-primary">Next of {queue.length} →</Link>}<StatusBadge status={r.status} /></div>} />

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.9fr)_minmax(0,1fr)]">
        <Card>
          <h2 className="text-lg font-bold">{r.type === 'group' ? r.groupName : u.name}</h2>
          <p className="mt-2 text-ink-variant">{r.type === 'group' ? `Group registration · ${r.participants.length} people` : 'Individual registration'} · Submitted {fdate(r.submittedAt)}</p>
          <p className="mt-3 text-sm font-bold">{t.title}</p>
          <p className="num mt-2 border-b border-outline-variant pb-3 text-ink-variant">{fdate(t.startDate)} – {fdate(t.endDate)} · {t.venue} · {etb(t.fee)}</p>
          <p className="eyebrow mt-3">Payment receipt</p>
          {r.receiptData && <div className="mt-2"><ReceiptView data={r.receiptData} name={r.receiptName} amount={r.amountPaid} reference={r.reference} /></div>}
          <div className="mt-2 rounded-lg bg-surface-high p-4"><p className="eyebrow">Bank transfer</p><p className="num mt-1 text-[32px] font-bold leading-10">{etb(r.amountPaid)}</p><p className="num text-[13px] text-ink-variant">Transaction {r.reference}</p></div>
          <div className="mt-3 flex items-center justify-between gap-3"><span className="truncate text-[13px] text-ink-variant">{r.receiptName}</span><Button variant="secondary" size="sm" onClick={() => setView(true)}>Open</Button></div>
        </Card>

        <Card className="h-fit">
          <h2 className="text-lg font-bold">Review decision</h2>
          {flags.length > 0 && <div className="mt-3 space-y-2"><Badge tone={blockers.length ? 'bad' : 'warn'}>Flagged</Badge>{flags.map(x => <p key={x.id} className="text-ink-variant">{x.text}</p>)}</div>}
          {decided ? <p className="mt-3 text-ink-variant">{r.status === 'approved' ? 'Approved.' : r.status === 'rejected' ? 'Rejected.' : r.status === 'cancelled' ? 'Cancelled by the trainee.' : 'Sent back for a fix.'} {r.adminNote}{r.status !== 'cancelled' && <button onClick={() => { setRedo(r.id); setReason(''); }} className="mt-2 block text-sm font-bold text-ink underline">Change decision</button>}</p> : <div className="mt-3">
            <Field label="Reason" error={err}><Textarea value={reason} onChange={e => { setReason(e.target.value); setErr(''); }} error={!!err} placeholder="Enter reason for correction or rejection" /></Field>
            <details className="mt-2"><summary className="cursor-pointer text-[13px] font-bold">Quick reasons</summary>
              <div className="mt-2 grid gap-1.5">{QUICK[pick].map(x => <button key={x} onClick={() => { setReason(x); setErr(''); }} className="rounded-lg border border-outline-variant px-3 py-2 text-left hover:border-ink">{x}</button>)}</div></details>
            <div className="mt-3 flex flex-wrap gap-1.5"><Button size="sm" disabled={full} onClick={() => ask('approved')}>Approve</Button><Button size="sm" variant="secondary" onClick={() => ask('correction')}>Ask to fix</Button><Button size="sm" variant="secondary" onClick={() => ask('rejected')}>Reject</Button></div>
          </div>}
          {!decided && full && <p className="mt-2 text-sm text-error">This training is full, so it cannot be approved. Raise the capacity first.</p>}
          <LinkButton href="/admin/review" variant="secondary" size="sm" className="mt-3">‹ Back to list</LinkButton>
        </Card>
      </div>

      <Card className="mt-4">
        <p className="eyebrow">Review history</p>
        <p className="mt-1 text-ink-variant">{fdate(r.submittedAt)} · Submitted with receipt{r.resubmissions ? ` · Sent again ${r.resubmissions}×` : ''}{r.reviewedAt ? ` · Reviewed ${fdate(r.reviewedAt)}` : ''}</p>
      </Card>

      <div className="mt-4 grid items-start gap-4 lg:grid-cols-2">
        <div className="contents">
          <Card><h2 className="mb-1 font-extrabold">Payment check</h2><dl><KV label="Expected" mono>{etb(r.expected)}</KV><KV label="Paid" mono><span className={r.amountPaid !== r.expected ? 'text-warning' : 'text-success'}>{etb(r.amountPaid)}</span></KV><KV label="Reference" mono>{r.reference}</KV><KV label="Submitted">{fdate(r.submittedAt)}{r.resubmissions ? ` · resubmitted ${r.resubmissions}×` : ''}</KV><KV label="Source">{r.source}</KV>{r.note && <KV label="Trainee note">{r.note}</KV>}</dl></Card>
          <Card><div className="flex items-center justify-between"><h2 className="font-extrabold">{r.type === 'group' ? 'Group contact' : 'Trainee'}</h2><Link href={`/admin/trainees/${u.id}`} className="text-[15px] font-semibold text-secondary underline">Open profile</Link></div>
            <dl className="mt-1"><KV label="Name">{u.name}</KV><KV label="Email">{u.email}</KV><KV label="Mobile" mono>{fmtPhone(u.phone)}</KV><KV label="Organization">{u.employer || '—'}</KV>{r.groupTin && <KV label="TIN" mono>{r.groupTin}</KV>}</dl></Card>
          {r.type === 'individual' && t.form.length > 0 && <Card><h2 className="mb-1 font-extrabold">Form answers</h2><dl>{t.form.filter(f => r.answers[f.id]).map(f => <KV key={f.id} label={f.label}>{r.answers[f.id]}</KV>)}{!Object.keys(r.answers).length && <p className="py-2 text-ink-variant">No answers.</p>}</dl></Card>}
          {r.type === 'group' && (
            <Card pad={false}><div className="flex items-center justify-between border-b border-outline-variant px-4 py-3"><h2 className="font-extrabold">Participants <span className="num text-ink-variant">({r.participants.length})</span></h2>{!decided && <span className="text-[15px] text-ink-variant">{sel.length} selected · {seatsLeft(data, t)} seats left</span>}</div>
              <ul className="divide-y divide-outline-variant/70">{r.participants.map(p => <li key={p.id} className="flex flex-wrap items-center gap-3 px-4 py-2.5">{!decided ? <Checkbox checked={sel.includes(p.id)} onChange={c => setKeep(c ? [...sel, p.id] : sel.filter(x => x !== p.id))} label={<span className="font-semibold">{p.name}</span>} /> : <span className="flex-1 font-semibold">{p.name}</span>}<span className="num ml-auto text-[15px] text-ink-variant">{fmtPhone(p.phone)}</span>{decided && <StatusBadge status={p.status === 'removed' ? 'cancelled' : p.status} />}{!p.email && <span title="No email"><TriangleAlert className="size-4 text-warning" /></span>}{t.form.some(f => p.answers?.[f.id]) && <span className="w-full text-[13px] text-ink-variant">{t.form.filter(f => p.answers?.[f.id]).map(f => `${f.label}: ${p.answers![f.id]}`).join(' · ')}</span>}</li>)}</ul></Card>)}
        </div>
      </div>

      <Modal open={!!mode} onClose={() => setMode(null)} title={mode === 'approved' ? 'Approve registration' : mode === 'rejected' ? 'Reject registration' : 'Request a correction'}
        footer={<><Button variant="secondary" onClick={() => setMode(null)}>Cancel</Button><Button onClick={submit}>{mode === 'approved' ? 'Confirm approval' : mode === 'rejected' ? 'Confirm rejection' : 'Send correction request'}</Button></>}>
        <p className="font-bold">{r.type === 'group' ? r.groupName : u.name} · {ref}</p>
        {mode === 'approved' ? <>
          <p className="mt-3 text-sm">Confirm that the receipt matches the booking and that a seat is available.</p>
          {blockers.length > 0 && <div className="mt-3"><Banner tone="bad" title="Please check these first">{blockers.map(x => x.text).join(' ')} You can still approve, but check first.</Banner></div>}
          <p className="mt-2 text-ink-variant">{r.type === 'group' ? `${sel.length} participants will get a confirmed seat.` : 'The trainee gets a confirmation email and SMS.'}</p>
          {err && <p className="mt-2 text-error" role="alert">{err}</p>}
        </> : <p className="mt-3 text-sm">{reason}</p>}
      </Modal>
      <Modal open={view} onClose={() => setView(false)} title="Payment receipt" wide><ReceiptView data={r.receiptData} name={r.receiptName} amount={r.amountPaid} reference={r.reference} /></Modal>
    </div>
  );
}
