'use client';
import type { User } from '@/lib/types';
import { isEmail, isEthMobile, normPhone } from '@/lib/validate';
import { useParams } from 'next/navigation';
import { useState } from 'react';
import Link from 'next/link';
import { useApp } from '@/lib/providers';
import { findDuplicates, completionOf, logAudit, queueMessage } from '@/lib/logic';
import { fdate, phone as fmtPhone } from '@/lib/format';
import { Badge, Button, Card, Confirm, Modal, Field, Input, Select, Banner, LinkButton, NotFound, PageHeader, StatusBadge } from '@/components/ui';

export default function TraineeDetail() {
  const { id } = useParams<{ id: string }>(); const { data, me, update, toast } = useApp(); const [reset, setReset] = useState(false); const [off, setOff] = useState(false); const [edit, setEdit] = useState<User | null>(null); const [err, setErr] = useState('');
  const u = data.users.find(x => x.id === id && x.role === 'trainee');
  if (!u) return <NotFound what="trainee" href="/admin/trainees" label="Trainees" />;
  const regs = data.registrations.filter(r => r.userId === u.id || r.participants.some(p => p.userId === u.id)).sort((a, b) => b.submittedAt.localeCompare(a.submittedAt));
  const certs = data.certificates.filter(c => c.userId === u.id);
  const dup = findDuplicates(data).some(x => x.a.id === u.id || x.b.id === u.id);
  const box = (label: string, value: string) => <div><p className="eyebrow mb-1.5">{label}</p><p className="break-words rounded-lg border border-outline-variant px-3 py-2.5 text-ink-variant">{value}</p></div>;
  return (
    <div>
      <PageHeader title="Trainee profile" sub="View the account record and associated training activity." />
      <div className="mb-4 flex items-start justify-between gap-3">
        <div className="min-w-0"><h2 className="text-lg font-bold">{u.name}</h2><p className="num eyebrow mt-1">DBH-TR-{u.id.replace(/^u-?/, '').toUpperCase().padStart(4, '0')}</p></div>
        {dup ? <Badge tone="warn">Duplicate</Badge> : u.active ? <Badge tone="ok">Active</Badge> : <Badge>Inactive</Badge>}
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <Card><h2 className="mb-3 text-base font-bold">Contact</h2><div className="space-y-3">{box('Email', u.email)}{box('Phone', fmtPhone(u.phone))}{box('Organization', u.employer || '—')}{box('Region', u.region + (u.city ? `, ${u.city}` : ''))}{box('Occupation and education', [u.occupation, u.education].filter(Boolean).join(' · ') || '—')}</div></Card>
        <Card><h2 className="mb-3 text-base font-bold">Account preferences</h2><div className="space-y-3">{box('Language', u.language === 'am' ? 'አማርኛ' : 'English')}{box('SMS notifications', u.smsOptOut ? 'Off' : 'Enabled')}{box('Email', u.emailVerified ? 'Verified' : 'Not verified')}{box('Gender and birth date', `${u.gender || '—'} · ${fdate(u.birthDate)}`)}{box('Created', fdate(u.createdAt))}</div>
          {u.mergedEmails && u.mergedEmails.length > 0 && <p className="mt-3 text-ink-variant">Also signs in with: {u.mergedEmails.join(', ')}</p>}</Card>
      </div>
      <Card className="mt-4"><h2 className="mb-3 text-base font-bold">Registrations ({regs.length})</h2>
        <div className="hidden grid-cols-[2fr_1fr_1fr] gap-3 rounded-md bg-surface-high px-3 py-2.5 md:grid"><p className="eyebrow">Training</p><p className="eyebrow">Reference</p><p className="eyebrow">Status</p></div>
        {regs.length === 0 ? <p className="py-3 text-ink-variant">No registrations yet.</p> : <ul>{regs.map(r => <li key={r.id} className="border-b border-outline-variant last:border-0"><Link href={`/admin/review/${r.id}`} className="grid grid-cols-[1fr_auto] items-center gap-x-3 gap-y-1 px-1 py-3 hover:bg-surface-low md:grid-cols-[2fr_1fr_1fr] md:px-3"><span className="min-w-0"><span className="block truncate font-bold">{data.trainings.find(t => t.id === r.trainingId)!.title}</span>{r.status === 'approved' && (() => { const c = completionOf(data, r.trainingId, u.id); return <span className="num block text-[13px] text-ink-variant">Attendance {c.attendancePct}% ({c.present}/{c.total}) · Score {c.score === null ? '—' : `${c.score}%`} · Feedback {c.survey ? 'sent' : 'not sent'}</span>; })()}</span><span className="num hidden truncate text-ink-variant md:block">{r.reference}</span><StatusBadge status={r.status} /></Link></li>)}</ul>}
      </Card>
      {certs.length > 0 && <Card className="mt-4"><h2 className="mb-2 text-base font-bold">Certificates ({certs.length})</h2><ul>{certs.map(c => <li key={c.id} className="flex items-center justify-between gap-3 border-b border-outline-variant py-3 last:border-0"><div className="min-w-0"><p className="truncate font-bold">{data.trainings.find(t => t.id === c.trainingId)!.title}</p><p className="num text-ink-variant">{c.code}</p></div><StatusBadge status={c.status} /></li>)}</ul></Card>}
      <div className="mt-5 flex flex-wrap gap-2">
        <LinkButton href="/admin/trainees" variant="secondary">‹ Trainees</LinkButton>
        {dup && <LinkButton href="/admin/duplicates">Merge duplicate</LinkButton>}
        <Button variant="secondary" onClick={() => setReset(true)}>Send password reset</Button>
        <Button variant="secondary" onClick={() => { setErr(''); setEdit(u); }}>Edit profile</Button>
        {u.active ? <Button variant="danger" onClick={() => setOff(true)}>Deactivate</Button> : <Button onClick={() => { update(d => { d.users.find(x => x.id === u.id)!.active = true; logAudit(d, me!.name, 'trainee.reactivated', u.name); }); toast('Trainee reactivated'); }}>Reactivate</Button>}
      </div>
      <Modal open={!!edit} onClose={() => setEdit(null)} title="Edit profile" footer={<><Button variant="secondary" onClick={() => setEdit(null)}>Cancel</Button><Button onClick={() => {
        if (edit!.name.trim().split(/\s+/).length < 2) return setErr('Enter the full name.');
        if (!isEthMobile(edit!.phone)) return setErr('Enter a valid mobile number.');
        if (!isEmail(edit!.email)) return setErr('Enter a valid email.');
        if (data.users.some(x => x.id !== u.id && x.email.toLowerCase() === edit!.email.trim().toLowerCase())) return setErr('Another account already uses this email.');
        update(d => { Object.assign(d.users.find(x => x.id === u.id)!, { ...edit, phone: normPhone(edit!.phone) }); logAudit(d, me!.name, 'trainee.edited', edit!.name); }); setEdit(null); toast('Profile saved');
      }}>Save</Button></>}>
        {edit && <div className="space-y-4">{err && <Banner tone="bad">{err}</Banner>}
          {([['name', 'Full name'], ['email', 'Email'], ['phone', 'Mobile'], ['employer', 'Organization'], ['city', 'City or town'], ['occupation', 'Occupation']] as const).map(([k, l]) => <Field key={k} label={l}><Input value={edit[k]} onChange={e => setEdit({ ...edit, [k]: e.target.value })} /></Field>)}
          <Field label="Gender"><Select value={edit.gender} onChange={e => setEdit({ ...edit, gender: e.target.value })}><option value="">Not given</option><option>Female</option><option>Male</option></Select></Field>
          <Field label="Date of birth"><Input type="date" value={edit.birthDate} onChange={e => setEdit({ ...edit, birthDate: e.target.value })} /></Field></div>}
      </Modal>
      <Confirm open={reset} onClose={() => setReset(false)} title="Send password reset?" confirmLabel="Send link" body={`A reset link is emailed to ${u.email}.`} onConfirm={() => { update(d => { queueMessage(d, 'email', u.email, 'Reset your password'); logAudit(d, me!.name, 'trainee.password_reset_sent', u.name); }); toast('Reset link sent'); }} />
      <Confirm open={off} onClose={() => setOff(false)} danger title="Deactivate this trainee?" confirmLabel="Deactivate" body="They can no longer sign in. Their registrations and certificates stay in the records." onConfirm={() => { update(d => { d.users.find(x => x.id === u.id)!.active = false; logAudit(d, me!.name, 'trainee.deactivated', u.name); }); toast('Trainee deactivated', 'info'); }} />
    </div>
  );
}
