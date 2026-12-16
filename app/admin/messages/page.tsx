'use client';
import { useMemo, useState } from 'react';
import { useApp } from '@/lib/providers';
import { ago } from '@/lib/format';
import { Button, Card, Chips, Empty, Modal, PageHeader, Pager, SearchInput, Select, StatusBadge, usePaged } from '@/components/ui';
import { ResponsiveTable } from '@/components/admin';
import type { Message } from '@/lib/types';

const NOW = new Date('2026-12-16T09:00').getTime();
export default function Messages() {
  const { data, update, toast } = useApp();
  const [ch, setCh] = useState<'all' | 'email' | 'sms'>('all'); const [st, setSt] = useState<'all' | 'failed'>('all'); const [q, setQ] = useState(''); const [open, setOpen] = useState<Message | null>(null);
  const rows = useMemo(() => data.messages.filter(m => (ch === 'all' || m.channel === ch) && (st === 'all' || m.status === 'failed') && (!q || (m.to + m.subject).toLowerCase().includes(q.toLowerCase()))), [data.messages, ch, st, q]);
  const p = usePaged(rows, 10); const failed = data.messages.filter(m => m.status === 'failed');
  const resend = (m: Message) => { update(d => { const x = d.messages.find(y => y.id === m.id)!; x.status = 'sent'; x.time = new Date().toISOString(); }); toast('Message sent again'); setOpen(null); };
  return (
    <div>
      <PageHeader title="Messages" sub="Review outgoing email and SMS delivery for training operations." />
      <Chips value={ch} onChange={v => { setCh(v); p.setPage(1); }} options={[{ value: 'all', label: 'All messages' }, { value: 'email', label: 'Email' }, { value: 'sms', label: 'SMS' }]} />
      <div className="mt-5 grid gap-3 md:grid-cols-2">
        <div><p className="eyebrow mb-1.5">Search</p><SearchInput value={q} onChange={v => { setQ(v); p.setPage(1); }} placeholder="Recipient or subject" /></div>
        <div><p className="eyebrow mb-1.5">Filter</p><Select aria-label="Delivery state" value={st} onChange={e => { setSt(e.target.value as 'all' | 'failed'); p.setPage(1); }}><option value="all">All delivery states</option><option value="failed">Failed only</option></Select></div>
      </div>
      <div className="mt-4">
        <ResponsiveTable rows={p.slice} empty={<Card><Empty title="No messages" sub="Messages sent by the system appear here." /></Card>}
          cols={[
            { key: 's', label: 'Message', render: m => <button onClick={() => setOpen(m)} className="text-left hover:underline"><span className="block font-bold">{m.subject}</span><span className="num block text-[13px] text-ink-variant">{m.to}</span></button> },
            { key: 'c', label: 'Channel', render: m => <span className="uppercase text-ink-variant">{m.channel}</span> },
            { key: 't', label: 'Sent / scheduled', render: m => <span className="num text-ink-variant">{ago(m.time, NOW)}</span> },
            { key: 'st', label: 'Status', render: m => <StatusBadge status={m.status} /> },
          ]}
          card={m => <button className="block w-full text-left" onClick={() => setOpen(m)}><div className="flex items-start justify-between gap-2"><span className="min-w-0 font-bold">{m.subject}</span><StatusBadge status={m.status} /></div><p className="num mt-1 truncate text-ink-variant">{m.to}</p><p className="mt-1 text-[13px] uppercase text-ink-variant">{m.channel} · {ago(m.time, NOW)}</p></button>} />
        {failed.length > 0 && <Card className="mt-4"><h2 className="text-lg font-bold">Delivery exception</h2><p className="mt-2 text-ink-variant">{failed[0].subject} · could not be delivered to {failed[0].to}.{failed.length > 1 ? ` ${failed.length - 1} more failed.` : ''}</p><Button size="sm" variant="secondary" className="mt-3" onClick={() => setOpen(failed[0])}>Open message</Button></Card>}
        <Pager {...p} />
      </div>
      <Modal open={!!open} onClose={() => setOpen(null)} title={open?.channel === 'sms' ? 'SMS' : 'Email'} footer={open && <><Button variant="secondary" onClick={() => setOpen(null)}>Close</Button><Button onClick={() => resend(open)}>{open.status === 'failed' ? 'Retry' : 'Send again'}</Button></>}>
        {open && <div className="space-y-3"><div className="flex items-center justify-between"><StatusBadge status={open.status} /><span className="text-[15px] text-ink-variant">{ago(open.time, NOW)}</span></div><dl className="space-y-1 text-[15px]"><div className="flex gap-2"><dt className="w-14 text-ink-variant">To</dt><dd className="num font-semibold">{open.to}</dd></div><div className="flex gap-2"><dt className="w-14 text-ink-variant">Subject</dt><dd className="font-semibold">{open.subject}</dd></div></dl>
          <div className="rounded-lg bg-surface-low p-4 text-[14px] leading-6">{open.channel === 'email' ? <><p>Hello,</p><p className="mt-2">{open.subject}.</p>{open.body !== open.subject && <p className="mt-2">{open.body}</p>}<p className="mt-2">Sign in to the DBH Training Hub to see the details.</p><p className="mt-3 text-ink-variant">DBH Training and Research Development PLC</p></> : <p>{open.subject}</p>}</div>
          {open.cost && <p className="text-[15px] text-ink-variant">Cost: ETB {open.cost.toFixed(2)}</p>}</div>}
      </Modal>
    </div>
  );
}
