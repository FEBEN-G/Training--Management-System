'use client';
import { Tx } from '@/components/tx';
import Link from 'next/link';
import { useState } from 'react';
import { Banner, Button, Field, Input } from '@/components/ui';
import { isEmail } from '@/lib/validate';

export default function Forgot() {
  const [email, setEmail] = useState(''); const [err, setErr] = useState(''); const [sent, setSent] = useState(false); const [busy, setBusy] = useState(false);
  if (sent) return (
    <div>
      <h1 className="text-[28px] leading-9 md:text-[34px] md:leading-11 font-bold"><Tx>{"Check your inbox."}</Tx></h1>
      <p className="mt-2 text-ink-variant">If an account exists for <b className="text-ink">{email}</b>, we sent a link to reset your password. It works for 1 hour.</p>
      <Link href="/reset" className="mt-5 inline-flex h-11 items-center justify-center rounded-lg bg-primary px-4 text-[13px] font-bold text-on-primary"><Tx>{"Open reset link (demo) →"}</Tx></Link>
      <div className="mt-5 border-t border-outline-variant pt-4 text-xs font-bold"><button className="hover:underline" onClick={() => setSent(false)}><Tx>{"Try another email"}</Tx></button></div>
    </div>
  );
  return (
    <div>
      <h1 className="text-[28px] leading-9 md:text-[34px] md:leading-11 font-bold"><Tx>{"Reset your password."}</Tx></h1>
      <p className="mt-2 text-ink-variant"><Tx>{"Enter your account email. We’ll send a secure reset link if it matches an account."}</Tx></p>
      <form className="mt-6 space-y-4" noValidate onSubmit={e => { e.preventDefault(); if (!isEmail(email)) { setErr('Enter a valid email address.'); return; } setErr(''); setBusy(true); setTimeout(() => { setBusy(false); setSent(true); }, 500); }}>
        {err && <Banner tone="bad">{err}</Banner>}
        <Field label="Email address" htmlFor="email"><Input id="email" type="email" inputMode="email" placeholder="name@example.com" value={email} onChange={e => setEmail(e.target.value)} /></Field>
        <Button type="submit" size="lg" loading={busy}>Send reset link →</Button>
      </form>
      <div className="mt-5 border-t border-outline-variant pt-4 text-xs font-bold"><Link href="/signin" className="hover:underline"><Tx>{"Back to sign in"}</Tx></Link></div>
    </div>
  );
}
