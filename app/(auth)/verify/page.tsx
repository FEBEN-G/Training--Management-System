'use client';
import { Tx } from '@/components/tx';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useApp } from '@/lib/providers';
import { Button, LinkButton } from '@/components/ui';

export default function Verify() {
  const { me, update, toast } = useApp(); const [cool, setCool] = useState(0);
  useEffect(() => { if (cool <= 0) return; const t = setTimeout(() => setCool(cool - 1), 1000); return () => clearTimeout(t); }, [cool]);
  if (me?.emailVerified) return (
    <div>
      <h1 className="text-[28px] leading-9 md:text-[34px] md:leading-11 font-bold"><Tx>{"Email verified."}</Tx></h1>
      <p className="mt-2 text-ink-variant"><Tx>{"Your email is confirmed and you can register for trainings."}</Tx></p>
      <LinkButton href="/app" size="lg" className="mt-5">Browse trainings →</LinkButton>
    </div>
  );
  return (
    <div>
      <h1 className="text-[28px] leading-9 md:text-[34px] md:leading-11 font-bold"><Tx>{"Check your inbox."}</Tx></h1>
      <p className="mt-2 text-ink-variant">Use the link sent to <b className="text-ink">{me?.email ?? 'your email'}</b> to verify your DBH account. The link expires after 24 hours.</p>
      <div className="mt-5 rounded-lg border border-outline-variant p-3.5"><p className="text-xs font-bold"><Tx>{"Check your inbox"}</Tx></p><p className="mt-1.5 text-ink-variant"><Tx>{"Can’t find it? Check your spam folder or send it again."}</Tx></p></div>
      <div className="mt-5 flex flex-wrap gap-2">
        <Button size="lg" onClick={() => { if (me) update(d => { const u = d.users.find(x => x.id === me.id); if (u) u.emailVerified = true; }); toast('Email verified'); }}>Open verification link (demo) →</Button>
        <Button size="lg" variant="secondary" disabled={cool > 0} onClick={() => { setCool(30); toast('Verification email sent again', 'info'); }}>{cool > 0 ? `Resend in ${cool}s` : 'Resend email'}</Button>
      </div>
      <div className="mt-5 border-t border-outline-variant pt-4 text-xs font-bold"><Link href="/app" className="hover:underline"><Tx>{"Skip for now"}</Tx></Link></div>
    </div>
  );
}
