'use client';
import { Tx } from '@/components/tx';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useApp } from '@/lib/providers';
import { Banner, Modal, Button, Checkbox, Field, Input, cn } from '@/components/ui';
import { isEmail, isEthMobile, normPhone, pwScore } from '@/lib/validate';

export default function SignUp() {
  const { signUp, t } = useApp(); const router = useRouter();
  const [f, setF] = useState({ name: '', email: '', phone: '', pw: '' }); const [agree, setAgree] = useState(false); const [doc, setDoc] = useState<'terms' | 'privacy' | null>(null);
  const [errs, setErrs] = useState<Record<string, string>>({}); const [top, setTop] = useState(''); const [busy, setBusy] = useState(false);
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement>) => setF({ ...f, [k]: e.target.value });
  const score = pwScore(f.pw);
  const submit = (e: React.FormEvent) => {
    e.preventDefault(); const er: Record<string, string> = {};
    if (f.name.trim().split(/\s+/).length < 2) er.name = 'Enter your full name as it should appear on your certificate.';
    if (!isEmail(f.email)) er.email = 'Enter a valid email address.';
    if (!isEthMobile(f.phone)) er.phone = 'Enter a mobile number like 09 12 34 56 78.';
    if (f.pw.length < 8) er.pw = 'Use at least 8 characters.';
    if (!agree) er.agree = 'Please accept the terms to continue.';
    setErrs(er); setTop(''); if (Object.keys(er).length) return;
    setBusy(true);
    setTimeout(() => { const r = signUp({ name: f.name.trim(), email: f.email, phone: normPhone(f.phone), password: f.pw }); setBusy(false); if (r) setTop(r); else router.push('/verify'); }, 400);
  };
  return (
    <div>
      <h1 className="text-[28px] leading-9 md:text-[34px] md:leading-11 font-bold"><Tx>{"Create an account."}</Tx></h1>
      <p className="mt-2 text-ink-variant"><Tx>{"One account for training registration, feedback, and certificates."}</Tx></p>
      <form onSubmit={submit} className="mt-6 space-y-4" noValidate>
        {top && <Banner tone="bad" action={<Link href="/signin" className="font-semibold underline"><Tx>{"Go to sign in"}</Tx></Link>}>{top}</Banner>}
        <Field label={t('label.name', 'Full name')} error={errs.name} help="As it should appear on your certificate." htmlFor="name"><Input id="name" autoComplete="name" value={f.name} onChange={set('name')} error={!!errs.name} /></Field>
        <Field label={t('label.email', 'Email')} error={errs.email} htmlFor="email"><Input id="email" type="email" autoComplete="email" inputMode="email" value={f.email} onChange={set('email')} error={!!errs.email} /></Field>
        <Field label={t('label.phone', 'Mobile number')} error={errs.phone} help="We send SMS reminders to this number." htmlFor="phone">
          <div className="flex"><span className="inline-flex h-11 items-center rounded-l-lg border border-r-0 border-outline-variant bg-surface-low px-3 text-ink-variant num">+251</span><Input id="phone" type="tel" autoComplete="tel-national" inputMode="tel" className="rounded-l-none" value={f.phone} onChange={set('phone')} placeholder="9X XXX XXXX" error={!!errs.phone} /></div>
        </Field>
        <Field label={t('label.password', 'Password')} error={errs.pw} htmlFor="pw">
          <Input id="pw" type="password" autoComplete="new-password" value={f.pw} onChange={set('pw')} error={!!errs.pw} />
          {f.pw && <div className="mt-2 flex items-center gap-2"><div className="flex flex-1 gap-1">{[1, 2, 3, 4].map(i => <span key={i} className={cn('h-1.5 flex-1 rounded-full', i <= score ? (score <= 1 ? 'bg-error' : score <= 2 ? 'bg-warning' : 'bg-success') : 'bg-surface-high')} />)}</div><span className="text-sm text-ink-variant w-14">{['Too short', 'Weak', 'Fair', 'Good', 'Strong'][score]}</span></div>}
        </Field>
        <div><Checkbox checked={agree} onChange={setAgree} label={<>I agree to the <button type="button" className="font-semibold text-secondary underline" onClick={e => { e.preventDefault(); setDoc('terms'); }}>terms</button> and the <button type="button" className="font-semibold text-secondary underline" onClick={e => { e.preventDefault(); setDoc('privacy'); }}>privacy notice</button>.</>} />{errs.agree && <p className="text-[15px] text-error" role="alert">{errs.agree}</p>}</div>
        <Button type="submit" size="lg" loading={busy}>Create account →</Button>
      </form>
      <Modal open={!!doc} onClose={() => setDoc(null)} title={doc === 'terms' ? 'Terms' : 'Privacy notice'} footer={<Button onClick={() => setDoc(null)}>Close</Button>}>
        <ul className="list-disc space-y-2 pl-4">{(doc === 'terms'
          ? ['Give true details. Your name is printed on your certificate.', 'Your seat is confirmed only after your payment is checked.', 'A certificate is given when the attendance and results rules are met.']
          : ['DBH keeps your contact details, registrations, receipts and results to run your training.', 'Only you and DBH training staff can see them.', 'Anyone with your certificate code sees your name, the training and its dates only.', 'You can ask for a copy of your data, or ask us to delete it, from your profile.']).map(x => <li key={x}>{x}</li>)}</ul>
        <p className="mt-3 text-sm text-ink-variant"><Tx>{"Draft wording. DBH should approve the final text before launch."}</Tx></p>
      </Modal>
      <div className="mt-5 border-t border-outline-variant pt-4 text-sm font-bold">Already registered? <Link href="/signin" className="hover:underline"><Tx>{"Sign in"}</Tx></Link></div>
    </div>
  );
}
