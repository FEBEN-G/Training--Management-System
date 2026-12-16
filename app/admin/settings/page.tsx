'use client';
import { useState } from 'react';
import { Pencil, Trash2 } from 'lucide-react';
import { useApp } from '@/lib/providers';
import { logAudit } from '@/lib/logic';
import { uid } from '@/lib/format';
import type { PayAccount, Settings } from '@/lib/types';
import { Banner, Button, Card, Confirm, Field, Input, Modal, PageHeader, Segmented, Toggle, cn } from '@/components/ui';

export default function SettingsPage() {
  const { data, me, update, toast, resetDemo } = useApp();
  const [s, setS] = useState<Settings>(structuredClone(data.settings)); const [dirty, setDirty] = useState(false); const [acct, setAcct] = useState<PayAccount | null>(null); const [del, setDel] = useState<PayAccount | null>(null); const [reset, setReset] = useState(false); const [cat, setCat] = useState('');
  const set = (p: Partial<Settings>) => { setS({ ...s, ...p }); setDirty(true); };
  const save = () => { update(d => { d.settings = s; logAudit(d, me!.name, 'settings.updated', 'Portal settings'); }); setDirty(false); toast('Settings saved'); };
  const saveAcct = (a: PayAccount) => { const accounts = s.payAccounts.some(x => x.id === a.id) ? s.payAccounts.map(x => x.id === a.id ? a : x) : [...s.payAccounts, a]; set({ payAccounts: accounts }); setAcct(null); };
  return (
    <div>
      <PageHeader title="Settings" sub="Manage organizational details and bank accounts shown during registration." />
      <Card className="mb-4">
        <h2 className="text-base font-bold">Bank accounts</h2><p className="mb-3 mt-1 text-ink-variant">Trainees see these accounts in the payment step.</p>
        {s.payAccounts.length === 0 ? <Banner tone="warn">Add at least one account so trainees know where to pay.</Banner> : (
          <div className="rounded-lg border border-outline-variant">
            <div className="hidden grid-cols-[1.4fr_1.6fr_1fr_auto] gap-3 border-b border-outline-variant px-3 py-2.5 md:grid">{['Bank', 'Account holder', 'Account'].map(h => <p key={h} className="eyebrow">{h}</p>)}<span className="w-16" /></div>
            <ul>{s.payAccounts.map(a => <li key={a.id} className="grid grid-cols-[1fr_auto] items-center gap-x-3 gap-y-1 border-b border-outline-variant px-3 py-3 last:border-0 md:grid-cols-[1.4fr_1.6fr_1fr_auto]">
              <p className="font-bold">{a.bank}</p><p className="col-start-1 text-ink-variant md:col-start-auto">{a.name}</p><p className="num col-start-1 text-ink-variant md:col-start-auto">{a.number}</p>
              <div className="col-start-2 row-start-1 flex w-16 justify-end md:col-start-auto md:row-start-auto"><button aria-label="Edit account" onClick={() => setAcct(a)} className="size-8 rounded-md hover:bg-surface-low inline-flex items-center justify-center"><Pencil className="size-3.5" /></button><button aria-label="Delete account" onClick={() => setDel(a)} className="size-8 rounded-md text-error hover:bg-surface-low inline-flex items-center justify-center"><Trash2 className="size-3.5" /></button></div>
            </li>)}</ul>
          </div>)}
        <Button size="lg" className="mt-3" onClick={() => setAcct({ id: uid('pa'), bank: '', name: s.company, number: '' })}>+ Add bank account</Button>
      </Card>
      <Card className="mb-4"><h2 className="text-base font-bold">Training categories</h2><p className="mb-3 mt-1 text-ink-variant">Used to group trainings in the catalog.</p>
        <ul className="flex flex-wrap gap-2">{data.categories.map(c => { const used = data.trainings.some(t => t.categoryId === c.id); return <li key={c.id} className="flex h-9 items-center gap-2 rounded-lg border border-outline-variant px-3 text-sm font-bold">{c.name}{!used && <button aria-label={`Remove ${c.name}`} title="Remove" onClick={() => { update(d => { d.categories = d.categories.filter(x => x.id !== c.id); logAudit(d, me!.name, 'settings.category_removed', c.name); }); toast('Category removed', 'info'); }} className="text-error">×</button>}</li>; })}</ul>
        <form className="mt-3 flex max-w-md gap-2" onSubmit={e => { e.preventDefault(); const name = cat.trim(); if (!name) return; if (data.categories.some(c => c.name.toLowerCase() === name.toLowerCase())) return toast('That category already exists', 'err'); update(d => { d.categories.push({ id: uid('c'), name }); logAudit(d, me!.name, 'settings.category_added', name); }); setCat(''); toast('Category added'); }}><Input aria-label="New category" placeholder="New category" value={cat} onChange={e => setCat(e.target.value)} /><Button type="submit" variant="secondary">Add</Button></form>
      </Card>
      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="space-y-4"><h2 className="text-base font-extrabold">Organization</h2>
          <Field label="Company name"><Input value={s.company} onChange={e => set({ company: e.target.value })} /></Field><Field label="Motto"><Input value={s.motto} onChange={e => set({ motto: e.target.value })} /></Field><Field label="Address"><Input value={s.address} onChange={e => set({ address: e.target.value })} /></Field>
          <div className="grid gap-4 sm:grid-cols-2"><Field label="Phone"><Input className="num" value={s.phone} onChange={e => set({ phone: e.target.value })} /></Field><Field label="Email"><Input value={s.email} onChange={e => set({ email: e.target.value })} /></Field><Field label="Website"><Input value={s.website} onChange={e => set({ website: e.target.value })} /></Field><Field label="Telegram"><Input value={s.telegram} onChange={e => set({ telegram: e.target.value })} /></Field></div></Card>
        <div className="space-y-5">
          <Card className="space-y-4"><h2 className="text-base font-extrabold">Certificates</h2><div className="grid gap-4 sm:grid-cols-2"><Field label="Signatory"><Input value={s.signatory} onChange={e => set({ signatory: e.target.value })} /></Field><Field label="Title"><Input value={s.signatoryTitle} onChange={e => set({ signatoryTitle: e.target.value })} /></Field></div></Card>
          <Card className="space-y-3"><h2 className="text-base font-extrabold">Messaging</h2><div className="grid gap-4 sm:grid-cols-2"><Field label="SMS provider"><Input value={s.smsProvider} onChange={e => set({ smsProvider: e.target.value })} /></Field><Field label="Sender name" help="Up to 11 characters."><Input maxLength={11} value={s.senderName} onChange={e => set({ senderName: e.target.value })} /></Field></div>
            <Field label="Default language"><Segmented value={s.defaultLang} onChange={v => set({ defaultLang: v })} options={[{ value: 'en', label: 'English' }, { value: 'am', label: 'አማርኛ' }]} className="w-full sm:w-64" /></Field>
            <Toggle checked={s.weeklySummary} onChange={v => set({ weeklySummary: v })} label="Weekly summary email" sub="Registrations, revenue and pending reviews every Monday." /></Card>
          <Card className="space-y-2"><h2 className="text-base font-extrabold">Demo data</h2><p className="text-ink-variant">Everything here is saved in this browser only. Reset to the sample data at any time.</p><Button variant="secondary" onClick={() => setReset(true)}>Reset demo data</Button></Card>
        </div>
      </div>
      <div className={cn('fixed inset-x-0 bottom-16 z-20 border-t border-outline-variant bg-surface px-4 py-3 lg:sticky lg:bottom-4 lg:mt-5 lg:rounded-xl lg:border lg:shadow-float', !dirty && 'hidden')}><div className="flex items-center gap-3"><p className="hidden flex-1 text-ink-variant lg:block">Unsaved changes</p><Button variant="secondary" onClick={() => { setS(structuredClone(data.settings)); setDirty(false); }}>Discard</Button><Button className="flex-1 lg:flex-none" onClick={save}>Save settings</Button></div></div>
      {acct && <AcctModal a={acct} onClose={() => setAcct(null)} onSave={saveAcct} />}
      <Confirm open={!!del} onClose={() => setDel(null)} danger title="Delete this account?" body="Trainees will no longer see it as a payment option. Past registrations keep their records." confirmLabel="Delete" onConfirm={() => set({ payAccounts: s.payAccounts.filter(x => x.id !== del!.id) })} />
      <Confirm open={reset} onClose={() => setReset(false)} danger title="Reset all demo data?" body="All changes you made in this prototype are lost." confirmLabel="Reset" onConfirm={() => { resetDemo(); setTimeout(() => location.reload(), 300); }} />
    </div>
  );
}
function AcctModal({ a, onClose, onSave }: { a: PayAccount; onClose: () => void; onSave: (a: PayAccount) => void }) {
  const [f, setF] = useState(a); const [err, setErr] = useState('');
  return <Modal open onClose={onClose} title="Payment account" footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button onClick={() => { if (!f.bank.trim() || !f.number.trim()) return setErr('Enter the bank and the account number.'); onSave(f); }}>Save</Button></>}>
    <div className="space-y-4">{err && <Banner tone="bad">{err}</Banner>}<Field label="Bank or wallet" required><Input value={f.bank} onChange={e => setF({ ...f, bank: e.target.value })} placeholder="Commercial Bank of Ethiopia" /></Field><Field label="Account number" required><Input className="num" value={f.number} onChange={e => setF({ ...f, number: e.target.value })} /></Field><Field label="Account name"><Input value={f.name} onChange={e => setF({ ...f, name: e.target.value })} /></Field></div></Modal>;
}
