'use client';
import { Tx } from '@/components/tx';
import { useState } from 'react';
import { useApp } from '@/lib/providers';
import { EDUCATION, REGIONS } from '@/lib/seed';
import { isEthMobile, normPhone, pwScore } from '@/lib/validate';
import { Badge, Banner, Button, Card, Confirm, Field, Input, LinkButton, Modal, PageHeader, Select, Toggle, cn } from '@/components/ui';
import type { Lang, User } from '@/lib/types';

export default function Profile() {
  const { me, update, toast, setLang, signOut } = useApp();
  const [f, setF] = useState<User>(me!); const [errs, setErrs] = useState<Record<string, string>>({}); const [dirty, setDirty] = useState(false);
  const [pw, setPw] = useState({ cur: '', n: '', c: '' }); const [pwErr, setPwErr] = useState(''); const [del, setDel] = useState(false); const [pwOpen, setPwOpen] = useState(false);
  const set = <K extends keyof User>(k: K, v: User[K]) => { setF({ ...f, [k]: v }); setDirty(true); };
  const save = () => {
    const e: Record<string, string> = {};
    if (f.name.trim().split(/\s+/).length < 2) e.name = 'Enter your full name.';
    if (!isEthMobile(f.phone)) e.phone = 'Enter a valid mobile number.';
    setErrs(e); if (Object.keys(e).length) return;
    update(d => { const u = d.users.find(x => x.id === me!.id)!; Object.assign(u, { ...f, phone: normPhone(f.phone), name: f.name.trim() }); });
    setLang(f.language); setDirty(false); toast('Profile saved');
  };
  const changePw = () => {
    if (!pw.cur) return setPwErr('Enter your current password.'); if (pw.n.length < 8) return setPwErr('New password needs at least 8 characters.'); if (pw.n !== pw.c) return setPwErr('The new passwords do not match.');
    setPwErr(''); setPw({ cur: '', n: '', c: '' }); setPwOpen(false); toast('Password changed');
  };
  const score = pwScore(pw.n);
  return (
    <div>
      <PageHeader title="My profile" sub="Manage your personal details, preferences and account." />
      <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_330px]">
        <div className="space-y-4">
          <Card className="space-y-4"><h2 className="text-base font-bold"><Tx>{"Personal details"}</Tx></h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Full name" required error={errs.name} help="As it should appear on your certificate."><Input value={f.name} onChange={e => set('name', e.target.value)} error={!!errs.name} /></Field>
              <Field label="Email" help="To change your email, contact DBH."><div className="flex items-center gap-2"><Input value={f.email} disabled />{me!.emailVerified ? <Badge tone="ok">Verified</Badge> : <LinkButton href="/verify" variant="secondary" size="sm">Verify</LinkButton>}</div></Field>
              <Field label="Phone" required error={errs.phone}><Input className="num" inputMode="tel" value={f.phone} onChange={e => set('phone', e.target.value)} error={!!errs.phone} /></Field>
              <Field label="Organization"><Input value={f.employer} onChange={e => set('employer', e.target.value)} /></Field>
            </div>
            <details>
              <summary className="cursor-pointer text-sm font-bold">More details</summary>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <Field label="Gender"><Select value={f.gender} onChange={e => set('gender', e.target.value)}><option value="">Prefer not to say</option><option>Female</option><option>Male</option></Select></Field>
                <Field label="Date of birth"><Input type="date" value={f.birthDate} onChange={e => set('birthDate', e.target.value)} /></Field>
                <Field label="Region"><Select value={f.region} onChange={e => set('region', e.target.value)}>{REGIONS.map(r => <option key={r}>{r}</option>)}</Select></Field>
                <Field label="City or town"><Input value={f.city} onChange={e => set('city', e.target.value)} /></Field>
                <Field label="Education"><Select value={f.education} onChange={e => set('education', e.target.value)}><option value="">Select…</option>{EDUCATION.map(r => <option key={r}>{r}</option>)}</Select></Field>
                <Field label="Occupation"><Input value={f.occupation} onChange={e => set('occupation', e.target.value)} /></Field>
              </div>
            </details>
            <div className="flex flex-wrap gap-2"><Button onClick={save} disabled={!dirty}>Save changes</Button>{dirty && <Button variant="secondary" onClick={() => { setF(me!); setDirty(false); setErrs({}); }}>Discard</Button>}</div>
          </Card>

          <Card><h2 className="text-base font-bold"><Tx>{"Security & privacy"}</Tx></h2>
            <ul className="mt-2">{[{ a: 'Change password', b: 'Update your account password.', go: () => { setPwErr(''); setPwOpen(true); } }, { a: 'Download my data', b: 'We email you a copy within 24 hours.', go: () => toast('We will email your data export within 24 hours', 'info') }, { a: 'Delete my data', b: 'Remove your account details. Issued certificates stay verifiable.', go: () => setDel(true) }].map(x => (
              <li key={x.a} className="border-b border-outline-variant last:border-0"><button onClick={x.go} className="flex w-full items-center justify-between gap-3 py-3 text-left hover:underline"><span><span className="block font-bold">{x.a}</span><span className="block text-ink-variant">{x.b}</span></span><span aria-hidden>→</span></button></li>))}</ul>
          </Card>
        </div>

        <Card><h2 className="text-base font-bold"><Tx>{"Preferences"}</Tx></h2>
          <p className="eyebrow mb-2 mt-3"><Tx>{"Language"}</Tx></p>
          <div className="flex gap-1.5">{(['en', 'am'] as Lang[]).map(l => <Button key={l} variant={f.language === l ? 'primary' : 'secondary'} aria-pressed={f.language === l} onClick={() => { setF({ ...f, language: l }); update(d => { d.users.find(x => x.id === me!.id)!.language = l; }); setLang(l); }}>{l === 'en' ? 'English' : 'አማርኛ'}</Button>)}</div>
          <div className="mt-3 border-t border-outline-variant pt-3"><Toggle checked={!f.smsOptOut} onChange={v => { setF({ ...f, smsOptOut: !v }); update(d => { d.users.find(x => x.id === me!.id)!.smsOptOut = !v; }); toast(v ? 'SMS reminders on' : 'SMS reminders off'); }} label="SMS notifications" sub="Registration and class reminders." /></div>
        </Card>
      </div>
      <Modal open={pwOpen} onClose={() => setPwOpen(false)} title="Change password" footer={<><Button variant="secondary" onClick={() => setPwOpen(false)}>Cancel</Button><Button onClick={changePw}>Change password</Button></>}>
        <div className="space-y-4">
          {pwErr && <Banner tone="bad">{pwErr}</Banner>}
          <Field label="Current password"><Input type="password" autoComplete="current-password" value={pw.cur} onChange={e => setPw({ ...pw, cur: e.target.value })} /></Field>
          <Field label="New password"><Input type="password" autoComplete="new-password" value={pw.n} onChange={e => setPw({ ...pw, n: e.target.value })} />{pw.n && <div className="mt-2 flex gap-1">{[1, 2, 3, 4].map(i => <span key={i} className={cn('h-1.5 flex-1 rounded-full', i <= score ? 'bg-primary' : 'bg-surface-high')} />)}</div>}</Field>
          <Field label="Confirm new password"><Input type="password" autoComplete="new-password" value={pw.c} onChange={e => setPw({ ...pw, c: e.target.value })} /></Field>
        </div>
      </Modal>
      <Confirm open={del} onClose={() => setDel(false)} danger title="Delete your account?" confirmLabel="Delete account" body="Your personal details are removed and your registrations are anonymised. This cannot be undone." onConfirm={() => { update(d => { const u = d.users.find(x => x.id === me!.id)!; u.active = false; }); signOut(); toast('Account deleted', 'info'); }} />
    </div>
  );
}
