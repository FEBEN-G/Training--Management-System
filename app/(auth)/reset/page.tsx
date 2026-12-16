'use client';
import { Tx } from '@/components/tx';
import Link from 'next/link';
import { useState } from 'react';
import { Banner, Button, Field, Input, cn } from '@/components/ui';
import { pwScore } from '@/lib/validate';

export default function Reset() {
  const [pw, setPw] = useState(''); const [pw2, setPw2] = useState(''); const [err, setErr] = useState(''); const [done, setDone] = useState(false);
  const score = pwScore(pw);
  if (done) return (
    <div>
      <h1 className="text-[28px] leading-9 md:text-[34px] md:leading-11 font-bold"><Tx>{"Password updated."}</Tx></h1>
      <p className="mt-2 text-ink-variant"><Tx>{"You can now sign in with your new password."}</Tx></p>
      <Link href="/signin" className="mt-5 inline-flex h-11 items-center justify-center rounded-lg bg-primary px-4 text-[13px] font-bold text-on-primary"><Tx>{"Sign in →"}</Tx></Link>
    </div>
  );
  return (
    <div>
      <h1 className="text-[28px] leading-9 md:text-[34px] md:leading-11 font-bold"><Tx>{"Choose a new password."}</Tx></h1>
      <p className="mt-2 text-ink-variant"><Tx>{"Use at least 8 characters and avoid reusing an old password."}</Tx></p>
      <form className="mt-6 space-y-4" noValidate onSubmit={e => { e.preventDefault(); if (pw.length < 8) return setErr('Use at least 8 characters.'); if (pw !== pw2) return setErr('The two passwords do not match.'); setErr(''); setDone(true); }}>
        {err && <Banner tone="bad">{err}</Banner>}
        <Field label="New password" htmlFor="pw"><Input id="pw" type="password" autoComplete="new-password" value={pw} onChange={e => setPw(e.target.value)} />
          {pw && <div className="mt-2 flex gap-1">{[1, 2, 3, 4].map(i => <span key={i} className={cn('h-1.5 flex-1 rounded-full', i <= score ? (score <= 1 ? 'bg-error' : score <= 2 ? 'bg-warning' : 'bg-success') : 'bg-surface-high')} />)}</div>}</Field>
        <Field label="Confirm new password" htmlFor="pw2"><Input id="pw2" type="password" autoComplete="new-password" value={pw2} onChange={e => setPw2(e.target.value)} /></Field>
        <Button type="submit" size="lg">Update password →</Button>
      </form>
      <div className="mt-5 border-t border-outline-variant pt-4 text-xs font-bold"><Link href="/forgot" className="hover:underline"><Tx>{"Request a new link"}</Tx></Link></div>
    </div>
  );
}
