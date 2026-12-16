'use client';
import { Tx } from '@/components/tx';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useMemo, useState } from 'react';
import { Check, ClipboardPaste, Download, Plus, Trash2, User, Users } from 'lucide-react';
import { useApp } from '@/lib/providers';
import { groupTotal, queueMessage, seatsLeft } from '@/lib/logic';
import { etb, fdate, phone as fmtPhone, uid, todayIso } from '@/lib/format';
import { Banner, Button, Card, CopyButton, Field, Input, KV, Modal, NotFound, PageHeader, Select, Textarea, cn, LinkButton, Money } from '@/components/ui';
import { DynamicForm, FileBox, validateForm } from '@/components/dynamic-form';
import { isEmail, isEthMobile, normPhone } from '@/lib/validate';
import type { Participant } from '@/lib/types';

type PRow = { id: string; name: string; email: string; phone: string; gender: string; answers?: Record<string, string> };
const STEPS = ['Type', 'Details', 'Payment', 'Review'];

export default function Register() {
  const { slug } = useParams<{ slug: string }>(); const router = useRouter();
  const { data, me, update, toast } = useApp();
  const t = data.trainings.find(x => x.slug === slug && x.visibility !== 'draft');
  const [step, setStep] = useState(0); const [type, setType] = useState<'individual' | 'group'>('individual');
  const [answers, setAnswers] = useState<Record<string, string>>({}); const [org, setOrg] = useState(''); const [tin, setTin] = useState('');
  const [rows, setRows] = useState<PRow[]>([]);
  const [ref, setRef] = useState(''); const [paid, setPaid] = useState(''); const [receipt, setReceipt] = useState(''); const [receiptData, setReceiptData] = useState<string>(); const [note, setNote] = useState(''); const [bank, setBank] = useState('');
  const [errs, setErrs] = useState<Record<string, string>>({}); const [fileErr, setFileErr] = useState(''); const [paste, setPaste] = useState(false); const [busy, setBusy] = useState(false);
  const total = useMemo(() => !t ? { gross: 0, off: 0, total: 0 } : type === 'group' ? groupTotal(t, Math.max(rows.length, 0)) : { gross: t.fee, off: 0, total: t.fee }, [t, type, rows.length]);
  if (!t || !me) return <NotFound what="training" href="/app" label="Back to trainings" />;
  const left = seatsLeft(data, t); const closed = t.status !== 'open' || left === 0 || new Date(t.deadline) < new Date('2026-12-16');
  const existing = data.registrations.find(r => r.trainingId === t.id && r.userId === me.id && ['pending', 'approved', 'correction'].includes(r.status));
  if (existing) return <div className="mx-auto max-w-lg py-10"><Banner tone="info" title="You already registered for this training" action={<LinkButton href={`/app/registrations/${existing.id}`} variant="secondary">View my registration</LinkButton>}>Each person can register once. You can follow the status or fix any problem from your registrations.</Banner></div>;
  if (closed) return <div className="mx-auto max-w-lg py-10"><Banner tone="warn" title="Registration is closed">{left === 0 ? 'All seats are taken.' : 'The deadline has passed.'}</Banner><div className="mt-4"><LinkButton href="/app" variant="secondary">Back to trainings</LinkButton></div></div>;
  if (!me.emailVerified) return <div className="mx-auto max-w-lg py-10"><Banner tone="warn" title="Verify your email first" action={<LinkButton href="/verify" variant="secondary">Verify email</LinkButton>}>We need a confirmed email to send your approval and certificate.</Banner></div>;

  const first = t.allowGroup ? 0 : 1;
  const accounts = data.settings.payAccounts; const acct = accounts.find(a => a.id === bank);
  const fieldsOk = () => type === 'group' ? {} : validateForm(t.form, answers);
  const rowErr = (r: PRow, all: PRow[]) => {
    const e: string[] = [];
    if (r.name.trim().split(/\s+/).length < 2) e.push('Full name needed');
    if (!isEthMobile(r.phone)) e.push('Mobile number invalid');
    if (r.email && !isEmail(r.email)) e.push('Email invalid');
    if (all.some(o => o.id !== r.id && o.phone && normPhone(o.phone) === normPhone(r.phone) && isEthMobile(r.phone))) e.push('Duplicate phone in list');
    if (Object.keys(validateForm(t.form, r.answers ?? {})).length) e.push('Answer the required questions');
    return e;
  };
  const validate = (s: number) => {
    const e: Record<string, string> = {};
    if (s === 1) {
      Object.assign(e, fieldsOk());
      if (type === 'group') {
        if (!org.trim()) e.org = 'Enter the organization name.';
        if (rows.length < t.groupMin) e.rows = `Add at least ${t.groupMin} participants for a group registration.`;
        else if (rows.length > t.groupMax) e.rows = `A group can have at most ${t.groupMax} participants.`;
        else if (rows.length > left) e.rows = `Only ${left} seats are left. Remove ${rows.length - left} participant(s).`;
        else if (rows.some(r => rowErr(r, rows).length)) e.rows = 'Fix the highlighted participants.';
      }
    }
    if (s === 2) {
      if (!bank) e.bank = 'Choose the account you paid into.';
      if (ref.trim().length < 4) e.ref = 'Enter the transaction reference from your receipt.';
      if (!paid || isNaN(Number(paid)) || Number(paid) <= 0) e.paid = 'Enter the amount you paid.';
      if (!receipt) e.receipt = 'Upload a photo or PDF of your receipt.';
    }
    setErrs(e); return Object.keys(e).length === 0;
  };
  const next = () => {
    if (step === 1 || step === 2) if (!validate(step)) { setTimeout(() => document.querySelector('[role=alert]')?.scrollIntoView({ block: 'center', behavior: 'smooth' }), 50); return; }
    setErrs({}); setStep(step + 1); window.scrollTo({ top: 0 });
    if (step === 1 && !paid) setPaid(String(total.total));
  };
  const back = () => { setErrs({}); setStep(Math.max(first, step - 1)); window.scrollTo({ top: 0 }); };
  const submit = () => {
    setBusy(true);
    setTimeout(() => {
      const id = uid('r');
      const parts: Participant[] = type === 'group' ? rows.map(r => ({ id: uid('p'), name: r.name.trim(), email: r.email.trim(), phone: normPhone(r.phone), gender: r.gender, answers: r.answers, status: 'pending' })) : [];
      update(d => {
        d.registrations.unshift({ id, trainingId: t.id, userId: me.id, type, groupName: type === 'group' ? org.trim() : undefined, groupTin: type === 'group' ? tin : undefined, participants: parts, status: 'pending', expected: total.total, amountPaid: Number(paid), reference: ref.trim(), receiptName: receipt, receiptData, note, answers, submittedAt: todayIso(), resubmissions: 0, source: new URLSearchParams(window.location.search).get('src') || 'Website' });
        queueMessage(d, 'email', me.email, `We received your registration — ${t.title}`);
      });
      toast('Registration sent for review'); router.push(`/app/registrations/${id}?new=1`);
    }, 700);
  };
  const addRow = () => setRows([...rows, { id: uid('p'), name: '', email: '', phone: '', gender: '' }]);
  const setRow = (id: string, k: 'name' | 'email' | 'phone' | 'gender', v: string) => setRows(rows.map(r => r.id === id ? { ...r, [k]: v } : r));

  return (
    <div className="pb-20 lg:pb-8">
      <PageHeader title={step === 0 ? 'Register for training' : step === 1 ? (type === 'group' ? 'Group participants' : 'Registration details') : step === 2 ? 'Payment & receipt' : 'Review registration'} sub={step === 0 ? 'Choose how you’re registering, add details, then attach your payment receipt.' : step === 1 ? (type === 'group' ? 'Add the people who will attend on behalf of your organization.' : 'Check your details and answer the questions for this training.') : step === 2 ? 'Pay by bank transfer, then attach proof of payment.' : 'Check everything before you submit.'} back={{ href: `/app/trainings/${t.slug}`, label: 'Training' }} />
      <ol className="flex items-center gap-2 rounded-xl border border-outline-variant bg-surface p-3 md:gap-3 md:px-5 md:py-4" aria-label="Progress">
        {STEPS.map((s, i) => (
          <li key={s} className={cn('flex items-center gap-2 md:gap-3', i < 3 && 'flex-1')} aria-current={i === step ? 'step' : undefined}>
            <span className={cn('inline-flex size-8 shrink-0 items-center justify-center rounded-full border text-sm font-bold', i < step ? 'border-primary bg-primary text-on-primary' : i === step ? 'border-primary bg-primary-container text-primary' : 'border-field text-ink-variant')}>{i < step ? <Check aria-hidden className="size-4" /> : i + 1}</span>
            <span className={cn('text-sm font-semibold', i === step ? 'text-ink' : 'hidden text-ink-variant sm:inline')}>{s}</span>
            {i < 3 && <span aria-hidden className={cn('h-px flex-1', i < step ? 'bg-primary' : 'bg-outline-variant')} />}
          </li>))}
      </ol>

      <div className="mt-6 grid gap-5 xl:grid-cols-[minmax(0,1fr)_320px]">
      <div className="min-w-0 rounded-xl border border-outline-variant bg-surface p-4 md:p-7">
      <div className="space-y-6">
        {step === 0 && (
          <section>
            <h2 className="text-lg font-bold"><Tx>{"Who are you registering?"}</Tx></h2>
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              {[{ v: 'individual' as const, a: 'Individual', b: `Reserve one seat for yourself · ${etb(t.fee)}`, c: 'Continue as individual →' }, { v: 'group' as const, a: 'Group', b: `Reserve seats for ${t.groupMin}–${t.groupMax} participants · ${t.discountPct}% off from ${t.discountFrom}`, c: 'Continue as a group →' }].map(o => (
                <div key={o.v} className="flex flex-col items-start rounded-xl border border-field p-5 transition-colors hover:border-primary">
                  <span className="mb-3 inline-flex size-11 items-center justify-center rounded-lg bg-primary-container text-primary">{o.v === 'individual' ? <User aria-hidden className="size-5" /> : <Users aria-hidden className="size-5" />}</span>
                  <p className="font-bold">{o.a}</p><p className="mt-1 flex-1 text-ink-variant">{o.b}</p>
                  <Button className="mt-4" variant={o.v === 'individual' ? 'primary' : 'secondary'} onClick={() => { setType(o.v); setErrs({}); setStep(1); window.scrollTo({ top: 0 }); }}>{o.c}</Button>
                </div>))}
            </div>
            <p className="mt-4 text-ink-variant"><Tx>{"For a group you are the contact: you pay once and everyone is confirmed together."}</Tx></p>
          </section>
        )}

        {step === 1 && (
          <section className="space-y-5">
            <div><h2 className="text-lg font-bold">{type === 'group' ? 'Participants' : 'Your details'}</h2><p className="mt-1 text-ink-variant">{type === 'group' ? 'Enter details directly, or paste a list from a spreadsheet or CSV.' : 'We use your profile and a few questions for this training.'}</p></div>
            <div className="flex items-center gap-3 rounded-xl border border-outline-variant bg-surface-low p-4"><div className="min-w-0 flex-1"><p className="text-sm text-ink-variant">{type === 'group' ? 'Group contact' : 'Registering as'}</p><p className="font-bold">{me.name}</p><p className="truncate text-[15px] text-ink-variant">{me.email} · <span className="num">{fmtPhone(me.phone)}</span></p></div><Link href="/app/profile" className="text-[15px] font-semibold text-secondary underline"><Tx>{"Edit"}</Tx></Link></div>
            {type === 'group' && (<>
              <div className="grid gap-4 sm:grid-cols-2"><Field label="Organization name" required error={errs.org} htmlFor="org"><Input id="org" value={org} onChange={e => setOrg(e.target.value)} error={!!errs.org} /></Field><Field label="TIN (optional)" help="For the official receipt." htmlFor="tin"><Input id="tin" className="num" inputMode="numeric" value={tin} onChange={e => setTin(e.target.value)} /></Field></div>
              <div>
                <div className="flex items-end justify-between gap-2"><div><h3 className="font-extrabold">Participants <span className="num text-ink-variant">({rows.length})</span></h3><p className="text-[15px] text-ink-variant">Minimum {t.groupMin}, maximum {t.groupMax}.</p></div><div className="flex gap-2"><Button size="sm" variant="secondary" icon={<ClipboardPaste className="size-4" />} onClick={() => setPaste(true)}>Paste list</Button><Button size="sm" icon={<Plus className="size-4" />} onClick={addRow}>Add</Button></div></div>
                {errs.rows && <div className="mt-3"><Banner tone="bad">{errs.rows}</Banner></div>}
                {rows.length === 0 ? <div className="mt-3 rounded-xl border-2 border-dashed border-outline-variant p-8 text-center text-ink-variant">No participants yet. Add them one by one, or paste a list.</div> : (
                  <ul className="mt-3 space-y-3">{rows.map((r, i) => { const e = errs.rows ? rowErr(r, rows) : []; return (
                    <li key={r.id} className={cn('rounded-xl border bg-surface p-3.5', e.length ? 'border-error' : 'border-outline-variant')}>
                      <div className="mb-2 flex items-center justify-between"><span className="text-[15px] font-bold text-ink-variant">Participant {i + 1}</span><button aria-label={`Remove participant ${i + 1}`} onClick={() => setRows(rows.filter(x => x.id !== r.id))} className="size-9 rounded-full text-error hover:bg-error-container inline-flex items-center justify-center"><Trash2 className="size-4" /></button></div>
                      <div className="grid gap-3 sm:grid-cols-2"><Input aria-label="Full name" placeholder="Full name" value={r.name} onChange={e => setRow(r.id, 'name', e.target.value)} /><Input aria-label="Mobile" placeholder="Mobile 09…" inputMode="tel" value={r.phone} onChange={e => setRow(r.id, 'phone', e.target.value)} /><Input aria-label="Email" placeholder="Email (optional)" inputMode="email" value={r.email} onChange={e => setRow(r.id, 'email', e.target.value)} /><Select aria-label="Gender" value={r.gender} onChange={e => setRow(r.id, 'gender', e.target.value)}><option value="">Gender (optional)</option><option>Female</option><option>Male</option></Select></div>
                      {t.form.length > 0 && <div className="mt-3 border-t border-outline-variant pt-3"><DynamicForm fields={t.form.map(x => ({ ...x }))} answers={r.answers ?? {}} onChange={a => setRows(rows.map(x => x.id === r.id ? { ...x, answers: a } : x))} errors={errs.rows ? validateForm(t.form, r.answers ?? {}) : {}} idPrefix={r.id} /></div>}
                      {e.length > 0 && <p className="mt-2 text-[15px] text-error" role="alert">{e.join(' · ')}</p>}
                    </li>); })}</ul>)}
              </div>
            </>)}
            {type === 'individual' && t.form.length > 0 && <div className="rounded-xl border border-outline-variant p-4 md:p-5"><h3 className="mb-4 border-b border-outline-variant pb-3 font-bold"><Tx>{"About this training"}</Tx></h3><DynamicForm fields={t.form} answers={answers} onChange={setAnswers} errors={errs} /></div>}
          </section>
        )}

        {step === 2 && (
          <section className="space-y-5">
            <Card><h2 className="text-lg font-bold"><Tx>{"Bank transfer"}</Tx></h2>
              <dl className="mt-1"><KV label="Payee">{data.settings.company}</KV>{acct && <><KV label="Bank">{acct.bank}</KV><KV label="Account" mono>{acct.number}</KV></>}<KV label="Amount" mono>{etb(total.total)}</KV></dl>
              {total.off > 0 && <p className="mt-2 text-ink-variant">{rows.length} × {etb(t.fee)} − {t.discountPct}% group discount ({etb(total.off)})</p>}</Card>
            <Field label="Which account did you pay into?" required error={errs.bank}>
              <div className="space-y-2">{accounts.map(a => (
                <button key={a.id} type="button" aria-pressed={bank === a.id} onClick={() => setBank(a.id)} className={cn('flex w-full items-center gap-3 rounded-xl border-2 p-3.5 text-left', bank === a.id ? 'border-primary bg-surface-low' : 'border-outline-variant')}>
                  <span className={cn('size-5 shrink-0 rounded-full border-2 inline-flex items-center justify-center', bank === a.id ? 'border-primary' : 'border-outline')}>{bank === a.id && <span className="size-2.5 rounded-full bg-primary" />}</span>
                  <span className="min-w-0 flex-1"><span className="block font-bold">{a.bank}</span><span className="num block text-[15px] text-ink">{a.number}</span><span className="block truncate text-sm text-ink-variant">{a.name}</span></span>
                </button>))}</div>
              {acct && <div className="mt-2"><CopyButton text={acct.number} label="Copy account number" /></div>}
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Transaction reference" required error={errs.ref} help="Printed on your receipt." htmlFor="ref"><Input id="ref" className="num uppercase" value={ref} onChange={e => setRef(e.target.value)} error={!!errs.ref} autoCapitalize="characters" /></Field>
              <Field label="Amount you paid (ETB)" required error={errs.paid} htmlFor="paid"><Input id="paid" className="num" inputMode="numeric" value={paid} onChange={e => setPaid(e.target.value.replace(/[^\d.]/g, ''))} error={!!errs.paid} /></Field>
            </div>
            <Field label="Payment receipt" required error={errs.receipt || fileErr}><FileBox name={receipt} onPick={(n, d) => { setReceipt(n); setReceiptData(d); setFileErr(''); }} error={!!errs.receipt || !!fileErr} onError={setFileErr} /></Field>
            <Field label="Note for DBH (optional)" htmlFor="note"><Textarea id="note" value={note} onChange={e => setNote(e.target.value)} placeholder="Anything we should know about this payment" /></Field>
          </section>
        )}

        {step === 3 && (
          <section className="space-y-4">
            <div><h2 className="text-lg font-bold"><Tx>{"Review and submit"}</Tx></h2><p className="mt-1 text-ink-variant"><Tx>{"We review within 1 working day."}</Tx></p></div>
            <Card><dl><KV label="Training">{t.title}</KV><KV label="Starts">{fdate(t.startDate)}</KV><KV label="Registering">{type === 'group' ? `${org} · ${rows.length} people` : me.name}</KV>
              <KV label="Amount due" mono>{etb(total.total)}</KV><KV label="You paid" mono>{etb(Number(paid))}</KV><KV label="Account">{acct?.bank}</KV><KV label="Reference" mono>{ref.toUpperCase()}</KV><KV label="Receipt">{receipt}</KV></dl></Card>
            {Number(paid) !== total.total && <Banner tone="warn" title="The amount you paid is different">We will compare it with {etb(total.total)}. You may be asked to pay the difference.</Banner>}
            {type === 'group' && <Card pad={false}><div className="border-b border-outline-variant px-4 py-2.5 font-bold">Participants</div><ul className="divide-y divide-outline-variant/70">{rows.map(r => <li key={r.id} className="flex justify-between gap-3 px-4 py-2.5"><span className="truncate">{r.name}</span><span className="num text-ink-variant">{fmtPhone(r.phone)}</span></li>)}</ul></Card>}
            <p className="text-[15px] text-ink-variant"><Tx>{"By submitting, you confirm the payment details are correct."}</Tx></p>
          </section>
        )}
      </div>

      {step > 0 && (
        <div className="fixed inset-x-0 bottom-16 z-20 border-t border-outline-variant bg-surface px-4 py-3 lg:static lg:mt-8 lg:border-outline-variant lg:p-0 lg:pt-5">
          <div className="flex justify-between gap-3">
            {step > first ? <Button variant="secondary" size="lg" onClick={back}>← Back</Button> : <span />}
            {step < 3 ? <Button size="lg" onClick={next}>{['', 'Payment', 'Review'][step]} →</Button> : <Button size="lg" loading={busy} onClick={submit}>Submit registration →</Button>}
          </div>
        </div>
      )}
      </div>
      <Card className="h-fit">
        <p className="eyebrow"><Tx>{"Enrollment"}</Tx></p><p className="mt-2 text-base font-bold">{t.title}</p>
        <dl className="mt-2"><KV label="Date">{fdate(t.startDate)}</KV><KV label="Venue">{t.venue}</KV><KV label="Fee" mono>{etb(t.fee)}</KV><KV label="Seats left" mono>{left}</KV></dl>
      </Card>
      </div>
      <PasteModal open={paste} onClose={() => setPaste(false)} onAdd={list => { setRows([...rows, ...list.map(r => ({ ...r, id: uid('p') }))]); toast(`${list.length} participants added`); }} />
    </div>
  );
}

function PasteModal({ open, onClose, onAdd }: { open: boolean; onClose: () => void; onAdd: (r: Omit<PRow, 'id'>[]) => void }) {
  const [text, setText] = useState('');
  const parsed = text.split('\n').map(l => l.trim()).filter(Boolean).map((l, i) => { const [name = '', phone = '', email = '', gender = ''] = l.split(/[,\t;]/).map(x => x.trim()); const e: string[] = []; if (name.split(/\s+/).length < 2) e.push('name'); if (!isEthMobile(phone)) e.push('mobile'); if (email && !isEmail(email)) e.push('email'); return { line: i + 1, name, phone, email, gender, e }; });
  const bad = parsed.filter(p => p.e.length), good = parsed.filter(p => !p.e.length);
  const template = () => { const b = new Blob(['Full name,Mobile,Email,Gender\nSelam Wondimu,0911000001,selam@example.com,Female\n'], { type: 'text/csv' }); const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'participants-template.csv'; a.click(); };
  return (
    <Modal open={open} onClose={onClose} title="Paste participants" wide footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button disabled={!good.length} onClick={() => { onAdd(good.map(({ name, phone, email, gender }) => ({ name, phone, email, gender }))); setText(''); onClose(); }}>Add {good.length || ''} valid</Button></>}>
      <p className="text-ink-variant">One person per line: <span className="num"><Tx>{"Full name, Mobile, Email, Gender"}</Tx></span>. You can paste straight from Excel.</p>
      <button onClick={template} className="mt-2 inline-flex items-center gap-1.5 text-[15px] font-semibold text-secondary underline"><Download className="size-4" />Download CSV template</button>
      <Textarea className="num mt-3 min-h-40 text-[15px]" aria-label="Participants" value={text} onChange={e => setText(e.target.value)} placeholder={'Selam Wondimu, 0911000001, selam@example.com, Female'} />
      {parsed.length > 0 && <div className="mt-3 space-y-2"><p className="text-[15px] font-semibold"><span className="text-success">{good.length} valid</span>{bad.length > 0 && <span className="text-error"> · {bad.length} with problems</span>}</p>{bad.map(b => <p key={b.line} className="rounded-lg bg-error-container px-3 py-2 text-[15px] text-on-error-container">Line {b.line}: check {b.e.join(', ')}</p>)}</div>}
    </Modal>
  );
}
void Money;
