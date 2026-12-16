'use client';
import { Tx } from '@/components/tx';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { useApp } from '@/lib/providers';
import { Banner, Button, Field, Input } from '@/components/ui';

export default function SignIn() {
  const { signIn, signInAs, t, data } = useApp(); const router = useRouter();
  const [email, setEmail] = useState(''); const [pw, setPw] = useState(''); const [show, setShow] = useState(false); const [err, setErr] = useState(''); const [busy, setBusy] = useState(false);
  const go = (role: string) => { const next = new URLSearchParams(window.location.search).get('next'); router.push(next && next.startsWith('/') ? next : role === 'admin' ? '/admin' : '/app'); };
  const submit = (e: React.FormEvent) => {
    e.preventDefault(); setErr('');
    if (!email.trim() || !pw) { setErr('Enter your email and password.'); return; }
    const locked = Number(sessionStorage.getItem('dbh-lock') || 0);
    if (locked > Date.now()) { setErr(`Too many tries. Please wait ${Math.ceil((locked - Date.now()) / 60000)} minutes, or reset your password.`); return; }
    setBusy(true);
    setTimeout(() => { const r = signIn(email, pw); setBusy(false); if (r) {
      const n = Number(sessionStorage.getItem('dbh-tries') || 0) + 1; sessionStorage.setItem('dbh-tries', String(n % 8));
      if (n >= 8) sessionStorage.setItem('dbh-lock', String(Date.now() + 15 * 60000));
      setErr(n >= 8 ? 'Too many tries. Sign-in is paused for 15 minutes.' : n >= 5 ? `${r} ${8 - n} tries left.` : r);
    } else { sessionStorage.removeItem('dbh-tries'); const u = data.users.find(x => x.email.toLowerCase() === email.trim().toLowerCase()); go(u?.role ?? 'trainee'); } }, 350);
  };
  return (
    <div>
      <h1 className="text-[28px] leading-9 font-extrabold tracking-tight"><Tx>{"Welcome back."}</Tx></h1>
      <p className="mt-1 text-ink-variant"><Tx>{"Sign in to manage registrations and access your certificates."}</Tx></p>
      <form onSubmit={submit} className="mt-6 space-y-4" noValidate>
        {err && <Banner tone="bad">{err}</Banner>}
        <Field label={t('label.email', 'Email')} htmlFor="email"><Input id="email" type="email" autoComplete="email" inputMode="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" /></Field>
        <Field label={t('label.password', 'Password')} htmlFor="pw">
          <div className="relative"><Input id="pw" type={show ? 'text' : 'password'} autoComplete="current-password" value={pw} onChange={e => setPw(e.target.value)} className="pr-12" />
            <button type="button" onClick={() => setShow(!show)} aria-label={show ? 'Hide password' : 'Show password'} className="absolute right-1 top-1/2 -translate-y-1/2 size-10 inline-flex items-center justify-center text-ink-variant">{show ? <EyeOff className="size-5" /> : <Eye className="size-5" />}</button></div>
        </Field>
        <div className="flex justify-end"><Link href="/forgot" className="text-[13px] font-semibold text-secondary hover:underline"><Tx>{"Forgot password?"}</Tx></Link></div>
        <Button type="submit" size="lg" loading={busy}>{t('nav.signin', 'Sign in')} →</Button>
      </form>
      <p className="mt-6 text-center text-ink-variant">New to DBH Training Hub? <Link href="/signup" className="font-semibold text-secondary hover:underline"><Tx>{"Create an account"}</Tx></Link></p>
      <div className="mt-8 rounded-xl border border-dashed border-outline-variant p-4">
        <p className="text-xs font-bold uppercase tracking-wide text-outline"><Tx>{"Try the demo"}</Tx></p>
        <p className="text-[13px] text-ink-variant mt-1"><Tx>{"Any email from the demo data works with any 8+ character password."}</Tx></p>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <Button variant="secondary" size="sm" onClick={() => { signInAs('u1'); go('trainee'); }}>Trainee demo</Button>
          <Button variant="secondary" size="sm" onClick={() => { signInAs('a1'); go('admin'); }}>Admin demo</Button>
        </div>
      </div>
    </div>
  );
}
