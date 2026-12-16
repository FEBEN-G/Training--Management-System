'use client';
import { Tx } from '@/components/tx';
import { useParams } from 'next/navigation';
import { useState } from 'react';
import { Check, CircleX, Clock, FileSearch } from 'lucide-react';
import { useApp } from '@/lib/providers';
import { logAudit, linkParticipants, queueMessage } from '@/lib/logic';
import { etb, fdate, phone as fmtPhone, todayIso } from '@/lib/format';
import { Banner, Button, Card, Confirm, Modal, Field, Input, KV, LinkButton, NotFound, PageHeader, ReceiptView, StatusBadge, Textarea, cn } from '@/components/ui';
import { isEmail, isEthMobile, normPhone } from '@/lib/validate';
import { FileBox } from '@/components/dynamic-form';

export default function RegistrationDetail() {
  const { id } = useParams<{ id: string }>(); const { data, me, update, toast } = useApp();
  const r = data.registrations.find(x => x.id === id && x.userId === me?.id);
  const [ref, setRef] = useState(''); const [paid, setPaid] = useState(''); const [rec, setRec] = useState(''); const [recData, setRecData] = useState<string>(); const [note, setNote] = useState(''); const [errs, setErrs] = useState<Record<string, string>>({}); const [cancel, setCancel] = useState(false);
  const [swap, setSwap] = useState<{ id: string; name: string; phone: string; email: string } | null>(null); const [swapErr, setSwapErr] = useState('');
  if (!r) return <NotFound what="registration" href="/app/registrations" label="My registrations" />;
  const t = data.trainings.find(x => x.id === r.trainingId)!;
  const isNew = typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('new') === '1';
  const hasFb = data.feedback.some(f => f.trainingId === t.id && f.userId === me!.id);
  const steps = [
    { label: 'Submitted', sub: fdate(r.submittedAt), state: 'done' },
    { label: 'Under review', sub: r.status === 'pending' ? 'We reply within 1 working day' : r.reviewedAt ? fdate(r.reviewedAt) : '', state: r.status === 'pending' ? 'now' : 'done' },
    { label: r.status === 'approved' ? 'Seat confirmed' : r.status === 'rejected' ? 'Rejected' : r.status === 'correction' ? 'Correction needed' : r.status === 'cancelled' ? 'Cancelled' : 'Decision', sub: r.status === 'pending' ? '' : r.reviewedAt ? fdate(r.reviewedAt) : '', state: r.status === 'pending' ? 'todo' : r.status === 'approved' ? 'ok' : r.status === 'correction' ? 'now' : 'bad' },
  ];
  const resubmit = () => {
    const e: Record<string, string> = {};
    if (ref.trim().length < 4) e.ref = 'Enter the transaction reference.'; if (!paid || isNaN(Number(paid))) e.paid = 'Enter the amount you paid.'; if (!rec) e.rec = 'Upload your receipt again.';
    setErrs(e); if (Object.keys(e).length) return;
    update(d => { const x = d.registrations.find(y => y.id === r.id)!; x.reference = ref.trim(); x.amountPaid = Number(paid); x.receiptName = rec; x.receiptData = recData; x.note = note; x.status = 'pending'; x.resubmissions++; x.submittedAt = todayIso(); x.adminNote = undefined; queueMessage(d, 'email', me!.email, `We received your corrected registration — ${t.title}`); });
    toast('Sent again for review');
  };
  return (
    <div>
      <PageHeader back={{ href: '/app/registrations', label: 'Registrations' }} title={r.status === 'correction' ? 'Fix & resubmit' : 'Registration details'} sub={r.status === 'correction' ? 'Replace the requested information to continue your review.' : 'Follow the review of your training and payment.'} />
      <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_320px]">
      <div className="min-w-0">
      <div className="flex flex-wrap items-center gap-3"><StatusBadge status={r.status} />{r.resubmissions > 0 && <span className="text-ink-variant">Sent again {r.resubmissions}×</span>}</div>
      <h2 className="mt-2 text-lg font-bold">{t.title}</h2>
      {isNew && r.status === 'pending' && <div className="mt-4"><Banner tone="ok" title="Registration sent">We received your receipt and sent a confirmation email. We review within 1 working day.</Banner></div>}
      {r.status === 'approved' && <div className="mt-4"><Banner tone="ok" title="Your seat is confirmed" action={<LinkButton href={`/app/trainings/${t.slug}`} variant="secondary" size="sm">Open training page</LinkButton>}>{r.adminNote || 'See you at the first session.'}</Banner></div>}
      {r.status === 'rejected' && <div className="mt-4"><Banner tone="bad" title="Registration rejected" action={<LinkButton href={`/app/register/${t.slug}`} variant="secondary" size="sm">Register again</LinkButton>}>{r.adminNote}</Banner></div>}
      {r.status === 'correction' && <div className="mt-4"><Banner tone="info" title="Please fix this and send again">{r.adminNote}</Banner></div>}

      <ol className="mt-6 grid grid-cols-3 gap-2" aria-label="Status timeline">
        {steps.map((s, i) => (
          <li key={i} className="flex flex-col items-center text-center">
            <span className={cn('inline-flex size-9 items-center justify-center rounded-full', s.state === 'done' || s.state === 'ok' ? 'bg-primary text-on-primary' : s.state === 'now' ? 'bg-primary text-on-primary' : s.state === 'bad' ? 'bg-surface border border-error text-error' : 'bg-surface-mid text-ink-variant')}>
              {s.state === 'done' || s.state === 'ok' ? <Check className="size-4" /> : s.state === 'bad' ? <CircleX className="size-4" /> : s.state === 'now' ? <FileSearch className="size-4" /> : <Clock className="size-4" />}</span>
            <span className="mt-1.5 text-[15px] font-bold leading-4">{s.label}</span><span className="text-sm text-ink-variant">{s.sub}</span>
          </li>))}
      </ol>

      {r.status === 'correction' && (
        <Card className="mt-4">
          <div className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2"><Field label="Transfer reference" required error={errs.ref}><Input className="num uppercase" value={ref} onChange={e => setRef(e.target.value)} error={!!errs.ref} placeholder={r.reference} /></Field><Field label="Amount paid (ETB)" required error={errs.paid}><Input className="num" inputMode="numeric" value={paid} onChange={e => setPaid(e.target.value.replace(/[^\d.]/g, ''))} error={!!errs.paid} placeholder={String(r.expected)} /></Field></div>
            <Field label="Replacement receipt" required error={errs.rec}><FileBox name={rec} onPick={(n, d) => { setRec(n); setRecData(d); }} error={!!errs.rec} /></Field>
            <Field label="Note to reviewer" help="Optional"><Textarea value={note} onChange={e => setNote(e.target.value)} /></Field>
            <div className="flex justify-between gap-3"><LinkButton href="/app/registrations" variant="ghost">← Back</LinkButton><Button onClick={resubmit}>Resubmit →</Button></div>
          </div></Card>
      )}

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <Card><h2 className="mb-1 font-extrabold"><Tx>{"Payment"}</Tx></h2><dl><KV label="Expected" mono>{etb(r.expected)}</KV><KV label="You paid" mono>{etb(r.amountPaid)}</KV><KV label="Reference" mono>{r.reference}</KV><KV label="Registered as">{r.type === 'group' ? r.groupName : 'Individual'}</KV></dl></Card>
        <Card><h2 className="mb-3 font-extrabold"><Tx>{"Your receipt"}</Tx></h2><ReceiptView data={r.receiptData} name={r.receiptName} amount={r.amountPaid} reference={r.reference} /></Card>
      </div>
      {r.type === 'group' && <Card pad={false} className="mt-4"><div className="flex items-center justify-between border-b border-outline-variant px-4 py-3"><h2 className="font-extrabold">Participants ({r.participants.length})</h2></div><ul className="divide-y divide-outline-variant/70">{r.participants.map(p => <li key={p.id} className="flex items-center justify-between gap-3 px-4 py-2.5"><div className="min-w-0"><p className="truncate font-semibold">{p.name}</p><p className="num text-[15px] text-ink-variant">{fmtPhone(p.phone)}</p></div><span className="flex shrink-0 items-center gap-3"><StatusBadge status={p.status === 'removed' ? 'cancelled' : p.status} />{['pending', 'approved'].includes(r.status) && p.status !== 'removed' && new Date(t.startDate) > new Date('2026-12-16') && <button className="text-sm font-bold underline" onClick={() => { setSwapErr(''); setSwap({ id: p.id, name: '', phone: '', email: '' }); }}><Tx>{"Replace"}</Tx></button>}</span></li>)}</ul></Card>}

      <div className="mt-6 flex flex-col gap-2 sm:flex-row">
        {r.status === 'approved' && t.surveyOpen && !hasFb && <LinkButton href={`/app/feedback/${t.id}`}>Give feedback</LinkButton>}
        {r.status === 'pending' && <Button variant="secondary" onClick={() => setCancel(true)}>Cancel registration</Button>}
      </div>
      </div>
      <div className="space-y-4">
        <Card className="h-fit"><p className="eyebrow"><Tx>{"Enrollment"}</Tx></p><p className="mt-2 text-base font-bold">{t.title}</p><dl className="mt-2"><KV label="Date">{fdate(t.startDate)}</KV><KV label="Venue">{t.venue}</KV><KV label="Fee" mono>{etb(t.fee)}</KV></dl></Card>
        <Card><p className="eyebrow">{r.reference} · {fdate(r.submittedAt)}</p><p className="mt-2 text-ink-variant">{r.status === 'approved' ? 'Your seat is confirmed.' : r.status === 'rejected' ? 'This registration was not accepted.' : r.status === 'cancelled' ? 'This registration was cancelled.' : 'Your seat will be confirmed after the receipt is reviewed.'}</p></Card>
      </div>
      </div>
      <Modal open={!!swap} onClose={() => setSwap(null)} title="Replace a participant" footer={<><Button variant="secondary" onClick={() => setSwap(null)}>Cancel</Button><Button onClick={() => {
        if (swap!.name.trim().split(/\s+/).length < 2) return setSwapErr('Enter the full name.');
        if (!isEthMobile(swap!.phone)) return setSwapErr('Enter a mobile number like 0911 000 000.');
        if (swap!.email && !isEmail(swap!.email)) return setSwapErr('Check the email address.');
        update(d => { const p = d.registrations.find(y => y.id === r.id)!.participants.find(y => y.id === swap!.id)!; const old = p.name; Object.assign(p, { name: swap!.name.trim(), phone: normPhone(swap!.phone), email: swap!.email.trim(), gender: '', userId: undefined }); linkParticipants(d); logAudit(d, me!.name, 'registration.participant_replaced', t.title, `${old} → ${p.name}`); });
        setSwap(null); toast('Participant replaced');
      }}>Replace</Button></>}>
        {swap && <div className="space-y-4">{swapErr && <Banner tone="bad">{swapErr}</Banner>}<Field label="Full name" required><Input value={swap.name} onChange={e => setSwap({ ...swap, name: e.target.value })} /></Field><Field label="Mobile" required><Input className="num" inputMode="tel" value={swap.phone} onChange={e => setSwap({ ...swap, phone: e.target.value })} /></Field><Field label="Email (optional)"><Input value={swap.email} onChange={e => setSwap({ ...swap, email: e.target.value })} /></Field></div>}
      </Modal>
      <Confirm open={cancel} onClose={() => setCancel(false)} danger title="Cancel this registration?" confirmLabel="Cancel registration" body="Your seat will be released. If you already paid, contact DBH about your payment." onConfirm={() => { update(d => { const x = d.registrations.find(y => y.id === r.id)!; x.status = 'cancelled'; logAudit(d, me!.name, 'registration.cancelled', t.title, 'By trainee'); }); toast('Registration cancelled', 'info'); }} />
    </div>
  );
}
