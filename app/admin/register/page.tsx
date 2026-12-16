'use client';
import { useRouter } from 'next/navigation';
import { useMemo, useState } from 'react';
import { Search, UserPlus } from 'lucide-react';
import { useApp } from '@/lib/providers';
import { logAudit, queueMessage, seatsLeft } from '@/lib/logic';
import { etb, todayIso, uid } from '@/lib/format';
import { Avatar, Banner, Button, Card, Field, Input, LinkButton, PageHeader, Segmented, Select, Textarea, Toggle } from '@/components/ui';
import { DynamicForm, FileBox, validateForm } from '@/components/dynamic-form';
import { isEmail, isEthMobile, normPhone } from '@/lib/validate';

export default function RegisterOnBehalf() {
  const { data, me, update, toast } = useApp(); const router = useRouter();
  const [mode, setMode] = useState<'existing' | 'new'>('existing'); const [q, setQ] = useState(''); const [uidSel, setUidSel] = useState('');
  const [nu, setNu] = useState({ name: '', email: '', phone: '' }); const [tid, setTid] = useState(''); const [answers, setAnswers] = useState<Record<string, string>>({});
  const [paid, setPaid] = useState(true); const [ref, setRef] = useState(''); const [amt, setAmt] = useState(''); const [receipt, setReceipt] = useState(''); const [receiptData, setReceiptData] = useState<string>(); const [approve, setApprove] = useState(true); const [note, setNote] = useState(''); const [errs, setErrs] = useState<Record<string, string>>({});
  const t = data.trainings.find(x => x.id === tid);
  const matches = useMemo(() => q.length < 2 ? [] : data.users.filter(u => u.role === 'trainee' && u.active && (u.name + u.email + u.phone).toLowerCase().includes(q.toLowerCase())).slice(0, 5), [q, data.users]);
  const picked = data.users.find(u => u.id === uidSel);
  const open = data.trainings.filter(x => x.status === 'open');
  const submit = () => {
    const e: Record<string, string> = {};
    if (mode === 'existing' && !picked) e.user = 'Choose a trainee.';
    if (mode === 'new') { if (nu.name.trim().split(/\s+/).length < 2) e.name = 'Enter the full name.'; if (!isEmail(nu.email)) e.email = 'Enter a valid email.'; if (!isEthMobile(nu.phone)) e.phone = 'Enter a valid mobile.'; if (data.users.some(u => u.email.toLowerCase() === nu.email.trim().toLowerCase())) e.email = 'This email already has an account. Use “Existing trainee”.'; }
    if (!t) e.t = 'Choose a training.'; else {
      Object.assign(e, validateForm(t.form, answers));
      if (seatsLeft(data, t) < 1) e.t = 'This training is full.';
      if (picked && data.registrations.some(r => r.trainingId === t.id && r.userId === picked.id && ['pending', 'approved', 'correction'].includes(r.status))) e.user = 'This trainee already has an active registration for this training.';
    }
    if (paid) { if (ref.trim().length < 4) e.ref = 'Enter the reference (or a cash receipt number).'; if (!amt || isNaN(Number(amt))) e.amt = 'Enter the amount.'; }
    setErrs(e); if (Object.keys(e).length) { document.querySelector('[role=alert]')?.scrollIntoView({ block: 'center', behavior: 'smooth' }); return; }
    const id = uid('r'); let userId = picked?.id ?? '';
    update(d => {
      if (mode === 'new') { userId = uid('u'); d.users.push({ id: userId, name: nu.name.trim(), email: nu.email.trim(), phone: normPhone(nu.phone), gender: '', birthDate: '', region: 'Addis Ababa', city: '', education: '', occupation: '', employer: '', language: 'en', emailVerified: false, smsOptOut: false, role: 'trainee', createdAt: todayIso(), active: true }); queueMessage(d, 'email', nu.email.trim(), 'Your DBH Training Hub account (temporary password inside)'); }
      d.registrations.unshift({ id, trainingId: t!.id, userId, type: 'individual', participants: [], status: approve && paid ? 'approved' : 'pending', expected: t!.fee, amountPaid: paid ? Number(amt) : 0, reference: paid ? ref.trim() : 'UNPAID', receiptName: receipt || (paid ? 'recorded-by-admin' : '—'), receiptData: paid ? receiptData : undefined, note, answers, submittedAt: todayIso(), reviewedAt: approve && paid ? todayIso() : undefined, resubmissions: 0, source: 'Admin' });
      const u = d.users.find(x => x.id === userId)!;
      if (approve && paid) queueMessage(d, 'email', u.email, `Seat confirmed — ${t!.title}`); else queueMessage(d, 'email', u.email, `We registered you for ${t!.title}`);
      logAudit(d, me!.name, 'registration.created_by_admin', `${u.name} · ${t!.title}`, approve && paid ? 'Approved immediately' : 'Pending review');
    });
    toast(approve && paid ? 'Registered and approved. Trainee notified.' : 'Registration created.'); router.push(`/admin/review/${id}`);
  };
  return (
    <div>
      <PageHeader title="Register someone" sub="Record an offline registration for a trainee." />
      <div className="grid items-start gap-4 xl:grid-cols-2">
        <Card className="space-y-4"><h2 className="text-lg font-bold">Trainee details</h2>
          <Segmented value={mode} onChange={v => { setMode(v); setErrs({}); }} options={[{ value: 'existing', label: 'Existing trainee' }, { value: 'new', label: 'New trainee', icon: <UserPlus className="size-4" /> }]} className="w-full sm:w-96" />
          {mode === 'existing' ? (
            <Field label="Search by name, email or phone" error={errs.user}>
              {picked ? <div className="flex items-center gap-3 rounded-lg border border-primary bg-surface-low p-3"><Avatar name={picked.name} /><div className="min-w-0 flex-1"><p className="font-bold">{picked.name}</p><p className="truncate text-[13px] text-ink-variant">{picked.email}</p></div><Button size="sm" variant="secondary" onClick={() => setUidSel('')}>Change</Button></div> : <>
                <div className="relative"><Search className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-outline" /><Input className="pl-10" value={q} onChange={e => setQ(e.target.value)} placeholder="Start typing…" /></div>
                {matches.length > 0 && <ul className="mt-2 divide-y divide-outline-variant/70 rounded-lg border border-outline-variant bg-surface">{matches.map(u => <li key={u.id}><button className="flex w-full items-center gap-3 p-3 text-left hover:bg-surface-low" onClick={() => { setUidSel(u.id); setQ(''); }}><Avatar name={u.name} size={36} /><span className="min-w-0"><span className="block font-semibold">{u.name}</span><span className="block truncate text-[13px] text-ink-variant">{u.email}</span></span></button></li>)}</ul>}
                {q.length >= 2 && matches.length === 0 && <p className="mt-2 text-[13px] text-ink-variant">No match. Switch to “New trainee”.</p>}</>}
            </Field>
          ) : (
            <div className="space-y-4"><Banner tone="info">We create the account and email a temporary password. The trainee must change it at first sign in.</Banner>
              <Field label="Full name" required error={errs.name}><Input value={nu.name} onChange={e => setNu({ ...nu, name: e.target.value })} error={!!errs.name} /></Field>
              <div className="grid gap-4 sm:grid-cols-2"><Field label="Email" required error={errs.email}><Input type="email" value={nu.email} onChange={e => setNu({ ...nu, email: e.target.value })} error={!!errs.email} /></Field><Field label="Mobile" required error={errs.phone}><Input className="num" inputMode="tel" value={nu.phone} onChange={e => setNu({ ...nu, phone: e.target.value })} error={!!errs.phone} /></Field></div></div>)}
        </Card>

        <Card className="space-y-4"><h2 className="text-lg font-bold">Training and payment</h2>
          <Field label="Training" required error={errs.t}><Select value={tid} onChange={e => { setTid(e.target.value); setAnswers({}); }} error={!!errs.t}><option value="">Select…</option>{open.map(x => <option key={x.id} value={x.id}>{x.title} · {etb(x.fee)} · {seatsLeft(data, x)} seats</option>)}</Select></Field>
          {t && t.form.length > 0 && <DynamicForm fields={t.form} answers={answers} onChange={setAnswers} errors={errs} />}

          <Toggle checked={paid} onChange={setPaid} label="Payment received" sub="Turn off to hold the seat as unpaid." />
          {paid && <div className="space-y-4"><div className="grid gap-4 sm:grid-cols-2"><Field label="Reference or cash receipt no." required error={errs.ref}><Input className="num uppercase" value={ref} onChange={e => setRef(e.target.value)} error={!!errs.ref} /></Field><Field label="Amount received (ETB)" required error={errs.amt} help={t ? `Fee is ${etb(t.fee)}` : undefined}><Input className="num" inputMode="numeric" value={amt} onChange={e => setAmt(e.target.value.replace(/[^\d.]/g, ''))} error={!!errs.amt} /></Field></div>
            <Field label="Receipt copy (optional)"><FileBox name={receipt} onPick={(n, d) => { setReceipt(n); setReceiptData(d); }} /></Field></div>}
          <Field label="Internal note"><Textarea value={note} onChange={e => setNote(e.target.value)} placeholder="Paid in cash at the front desk" /></Field>
          <Toggle checked={approve} onChange={setApprove} label="Approve immediately" sub="Skips the review queue. The trainee gets the confirmation email and SMS." />
        </Card>
      </div>
      <div className="mt-5 flex flex-wrap gap-2"><LinkButton href="/admin/review" variant="secondary" size="lg">Cancel</LinkButton><Button size="lg" onClick={submit}>{approve && paid ? 'Register and approve' : 'Create registration'}</Button></div>
    </div>
  );
}
