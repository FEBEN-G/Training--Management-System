'use client';
import { Tx } from '@/components/tx';
import { useEffect, useState } from 'react';
import { BadgeCheck } from 'lucide-react';
import { useApp } from '@/lib/providers';
import { Banner, Button, Card, Field, Input, KV } from '@/components/ui';
import { fdate } from '@/lib/format';
import { SplitPage } from '@/components/brand';

export default function VerifyCert() {
  const { data, ready } = useApp();
  const [code, setCode] = useState(''); const [res, setRes] = useState<'idle' | 'valid' | 'revoked' | 'none'>('idle'); const [busy, setBusy] = useState(false);
  const cert = data.certificates.find(c => c.code === code.trim().toUpperCase());
  const check = (c = code) => {
    setBusy(true);
    setTimeout(() => { const f = data.certificates.find(x => x.code === c.trim().toUpperCase()); setRes(!f ? 'none' : f.status === 'valid' ? 'valid' : 'revoked'); setBusy(false); }, 450);
  };
  useEffect(() => { const c = new URLSearchParams(window.location.search).get('code'); if (ready && c) { setCode(c); check(c); } /* wait for saved data before checking */ // eslint-disable-next-line
  }, [ready]);
  const user = cert && data.users.find(u => u.id === cert.userId); const tr = cert && data.trainings.find(t => t.id === cert.trainingId);
  return (
    <SplitPage headline="Verify with confidence.">
      <h1 className="text-[28px] leading-9 md:text-[34px] md:leading-11 font-bold">{res === 'valid' ? 'Certificate verified.' : 'Verify a certificate.'}</h1>
      <p className="mt-2 text-ink-variant"><Tx>{"Enter the code printed next to the QR code. No account is required. Example: DBH-7K3M-92QX"}</Tx></p>
      <form className="mt-8 space-y-3" onSubmit={e => { e.preventDefault(); if (code.trim()) check(); }}>
        <Field label="Certificate code" htmlFor="code"><Input id="code" value={code} onChange={e => { setCode(e.target.value.toUpperCase()); setRes('idle'); }} placeholder="DBH-XXXX-XXXX" className="num uppercase" autoComplete="off" /></Field>
        <Button type="submit" size="lg" loading={busy} disabled={!code.trim()}>Verify certificate →</Button>
      </form>
      <div className="mt-6" aria-live="polite">
        {res === 'valid' && cert && user && tr && (
          <Card className="border-success/40"><div className="flex items-center gap-3 border-b border-outline-variant pb-4"><span className="inline-flex size-12 items-center justify-center rounded-full bg-success-container text-success"><BadgeCheck className="size-7" /></span><div><p className="text-lg font-extrabold text-success"><Tx>{"Valid certificate"}</Tx></p><p className="text-[15px] text-ink-variant"><Tx>{"Issued by DBH Training and Research Development PLC"}</Tx></p></div></div>
            <dl className="mt-1"><KV label="Awarded to">{user.name}</KV><KV label="Training">{tr.title}</KV><KV label="Training dates">{fdate(tr.startDate)} – {fdate(tr.endDate)}</KV><KV label="Issued on">{fdate(cert.issuedAt)}</KV><KV label="Code" mono>{cert.code}</KV></dl></Card>
        )}
        {res === 'revoked' && <Banner tone="bad" title="This certificate was revoked">It is no longer valid. Contact DBH if you believe this is a mistake.</Banner>}
        {res === 'none' && <Banner tone="bad" title="We could not find this code">Check for typing errors (0 and O, 1 and I look alike). If the code is correct, the certificate may not be genuine.</Banner>}
      </div>
      <p className="mt-10 text-center text-[15px] text-ink-variant"><Tx>{"We show only the name, training and dates. No contact details are ever shown."}</Tx></p>
    </SplitPage>
  );
}
