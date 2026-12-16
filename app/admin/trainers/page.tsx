'use client';
import { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { useApp } from '@/lib/providers';
import { logAudit } from '@/lib/logic';
import { fdate, uid } from '@/lib/format';
import type { Trainer } from '@/lib/types';
import { Badge, Banner, Button, Card, Confirm, Empty, Field, Input, LinkButton, Modal, PageHeader, SearchInput, Select, Textarea } from '@/components/ui';
import { isEmail, isEthMobile, normPhone } from '@/lib/validate';

export default function Trainers() {
  const { data, me, update, toast } = useApp(); const [q, setQ] = useState(''); const [edit, setEdit] = useState<Trainer | null>(null); const [del, setDel] = useState<Trainer | null>(null);
  const [avail, setAvail] = useState('all');
  const upcoming = (id: string) => data.trainings.flatMap(t => t.sessions.filter(x => x.trainerId === id && x.date >= '2026-12-16').map(x => ({ t, s: x }))).sort((a, b) => a.s.date.localeCompare(b.s.date))[0];
  const list = data.trainers.filter(t => (!q || (t.name + t.title + t.modules.join()).toLowerCase().includes(q.toLowerCase())) && (avail === 'all' || (avail === 'assigned') === !!upcoming(t.id)));
  const next = data.trainers.map(tr => { const n = upcoming(tr.id); return n && { tr, ...n }; }).filter(x => !!x).sort((a, b) => a.s.date.localeCompare(b.s.date))[0];
  const trainings = (id: string) => data.trainings.filter(t => t.trainerIds.includes(id));
  return (
    <div>
      <PageHeader title="Trainers" sub="Manage training facilitators, expertise and upcoming assignments." />
      <div className="grid gap-3 md:grid-cols-2">
        <div><p className="eyebrow mb-1.5">Search</p><SearchInput value={q} onChange={setQ} placeholder="Name or area of expertise" /></div>
        <div><p className="eyebrow mb-1.5">Availability</p><Select aria-label="Availability" value={avail} onChange={e => setAvail(e.target.value)}><option value="all">All trainers</option><option value="assigned">Has an upcoming session</option><option value="free">Not assigned</option></Select></div>
      </div>
      {next && <Card className="mt-4">
        <div className="flex items-start justify-between gap-3"><p className="eyebrow">Next session · {fdate(next.s.date)}</p><Badge tone="ok">Scheduled</Badge></div>
        <h2 className="mt-2 text-lg font-bold">{next.tr.name}</h2><p className="mt-1.5 text-ink-variant">{next.t.title} · {next.s.venue || next.t.venue}</p>
        <LinkButton href={`/admin/trainings/${next.t.id}`} variant="secondary" size="sm" className="mt-3">View training</LinkButton>
      </Card>}
      <Card className="mt-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3"><h2 className="text-base font-bold">Trainer directory</h2><p className="eyebrow">{list.length} trainers</p><Button size="sm" onClick={() => setEdit({ id: uid('tr'), name: '', title: '', bio: '', phone: '', email: '', modules: [] })}>+ Add trainer</Button></div>
        <div className="hidden grid-cols-[1.4fr_1.6fr_1fr_0.8fr] gap-3 rounded-md bg-surface-high px-3 py-2.5 md:grid">{['Trainer', 'Expertise', 'Next session', 'Status'].map(h => <p key={h} className="eyebrow">{h}</p>)}</div>
        {list.length === 0 ? <Empty title="No trainers found" /> : <ul>{list.map(tr => { const n = upcoming(tr.id); return (
          <li key={tr.id} className="border-b border-outline-variant last:border-0"><button onClick={() => setEdit(tr)} className="grid w-full grid-cols-[1fr_auto] items-center gap-x-3 gap-y-1 px-1 py-3 text-left hover:bg-surface-low md:grid-cols-[1.4fr_1.6fr_1fr_0.8fr] md:px-3">
            <span className="min-w-0"><span className="block truncate font-bold">{tr.name}</span><span className="block truncate text-[13px] text-ink-variant">{trainings(tr.id).length} training(s)</span></span>
            <span className="col-start-1 truncate text-ink-variant md:col-start-auto">{tr.modules.join(', ') || tr.title}</span>
            <span className="num col-start-1 text-ink-variant md:col-start-auto">{n ? fdate(n.s.date) : 'Not assigned'}</span>
            <span className="col-start-2 row-start-1 md:col-start-auto md:row-start-auto"><Badge tone="ok">Active</Badge></span></button></li>); })}</ul>}
      </Card>
      {edit && <TrainerModal tr={edit} isNew={!data.trainers.some(x => x.id === edit.id)} onClose={() => setEdit(null)} onDelete={() => { setDel(edit); setEdit(null); }} onSave={x => { update(d => { const i = d.trainers.findIndex(y => y.id === x.id); if (i >= 0) d.trainers[i] = x; else d.trainers.push(x); logAudit(d, me!.name, i >= 0 ? 'trainer.updated' : 'trainer.created', x.name); }); toast('Trainer saved'); setEdit(null); }} />}
      <Confirm open={!!del} onClose={() => setDel(null)} danger title={`Remove ${del?.name}?`} confirmLabel="Remove" body={del && trainings(del.id).length ? <Banner tone="warn">They are assigned to {trainings(del.id).length} training(s). Their sessions will show “To be confirmed”.</Banner> : 'This trainer is not assigned to any training.'} onConfirm={() => { update(d => { d.trainers = d.trainers.filter(x => x.id !== del!.id); d.trainings.forEach(t => { t.trainerIds = t.trainerIds.filter(x => x !== del!.id); t.sessions.forEach(s => { if (s.trainerId === del!.id) s.trainerId = ''; }); }); logAudit(d, me!.name, 'trainer.removed', del!.name); }); toast('Trainer removed', 'info'); }} />
    </div>
  );
}
function TrainerModal({ tr, isNew, onClose, onSave, onDelete }: { tr: Trainer; isNew: boolean; onClose: () => void; onSave: (t: Trainer) => void; onDelete: () => void }) {
  const [f, setF] = useState(tr); const [e, setE] = useState<Record<string, string>>({});
  const save = () => { const er: Record<string, string> = {}; if (!f.name.trim()) er.name = 'Enter the name.'; if (!isEmail(f.email)) er.email = 'Enter a valid email.'; if (!isEthMobile(f.phone)) er.phone = 'Enter a valid mobile.'; setE(er); if (!Object.keys(er).length) onSave({ ...f, phone: normPhone(f.phone) }); };
  return (
    <Modal open onClose={onClose} title={isNew ? 'Add trainer' : 'Edit trainer'} wide footer={<>{!isNew && <Button variant="ghost" className="!text-error sm:mr-auto" icon={<Trash2 className="size-4" />} onClick={onDelete}>Remove</Button>}<Button variant="secondary" onClick={onClose}>Cancel</Button><Button onClick={save}>Save</Button></>}>
      <div className="space-y-4"><div className="grid gap-4 sm:grid-cols-2"><Field label="Name" required error={e.name}><Input value={f.name} onChange={x => setF({ ...f, name: x.target.value })} error={!!e.name} /></Field><Field label="Title"><Input value={f.title} onChange={x => setF({ ...f, title: x.target.value })} /></Field><Field label="Email" required error={e.email}><Input value={f.email} onChange={x => setF({ ...f, email: x.target.value })} error={!!e.email} /></Field><Field label="Mobile" required error={e.phone}><Input className="num" value={f.phone} onChange={x => setF({ ...f, phone: x.target.value })} error={!!e.phone} /></Field></div>
        <Field label="Short bio"><Textarea value={f.bio} onChange={x => setF({ ...f, bio: x.target.value })} /></Field>
        <Field label="Modules they teach" help="Separate with commas."><Input value={f.modules.join(', ')} onChange={x => setF({ ...f, modules: x.target.value.split(',').map(s => s.trim()).filter(Boolean) })} /></Field></div>
    </Modal>
  );
}
