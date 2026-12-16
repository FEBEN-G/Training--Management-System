'use client';
import { useMemo, useState } from 'react';
import { Ban, Eye } from 'lucide-react';
import { useApp } from '@/lib/providers';
import { approvedUsers, completionOf, issueCertificates, logAudit } from '@/lib/logic';
import { fdate } from '@/lib/format';
import { Badge, Button, Card, Checkbox, Confirm, Empty, Modal, PageHeader, SearchInput, Select, Stat } from '@/components/ui';
import { TrainingSelect } from '@/components/admin';
import { CertificatePreview } from '@/components/certificate';

export default function AdminCertificates() {
  const { data, me, update, toast } = useApp();
  const [tid, setTid] = useState(data.trainings.find(t => t.status === 'completed')?.id ?? data.trainings.find(t => t.sessions.length)?.id ?? '');
  const t = data.trainings.find(x => x.id === tid); const users = useMemo(() => tid ? approvedUsers(data, tid) : [], [data, tid]);
  const [sel, setSel] = useState<string[]>([]); const [prev, setPrev] = useState<string | null>(null); const [rev, setRev] = useState<string | null>(null);
  const rows = users.map(u => ({ u, c: completionOf(data, tid, u.id), cert: data.certificates.find(x => x.trainingId === tid && x.userId === u.id) }));
  const eligible = rows.filter(r => r.c.eligible && !r.cert);
  const [q, setQ] = useState(''); const [status, setStatus] = useState('all'); const [confirmIssue, setConfirmIssue] = useState(false);
  const withCerts = data.trainings.filter(x => x.sessions.length > 0);
  const ready = withCerts.reduce((n, x) => n + approvedUsers(data, x.id).filter(u => completionOf(data, x.id, u.id).eligible && !data.certificates.some(c => c.trainingId === x.id && c.userId === u.id)).length, 0);
  const valid = data.certificates.filter(c => c.status === 'valid').length, revoked = data.certificates.length - valid;
  const stateOf = (r: typeof rows[number]) => r.cert ? (r.cert.status === 'valid' ? 'issued' : 'revoked') : r.c.eligible ? 'eligible' : 'pending';
  const shown = rows.filter(r => (status === 'all' || stateOf(r) === status) && (!q || (r.u.name + (r.cert?.code ?? '')).toLowerCase().includes(q.toLowerCase())));
  const issue = () => { update(d => { issueCertificates(d, tid, sel, me!.name); }); toast(`${sel.length} certificate(s) issued. Emails sent.`); setSel([]); setConfirmIssue(false); }; const pu = prev ? data.users.find(u => u.id === prev) : null;
  return (
    <div>
      <PageHeader title="Certificates" sub="Issue, trace, and revoke credentials with a clear audit trail." />
      <div className="grid gap-3 sm:grid-cols-3">
        <Stat label="Eligible" value={ready} sub="Ready for issuance" />
        <Stat label="Issued" value={valid} sub="Across all trainings" />
        <Stat label="Revoked" value={revoked} sub="Recorded in audit log" />
      </div>
      <div className="mt-5"><p className="eyebrow mb-1.5">Training</p><TrainingSelect value={tid} onChange={v => { setTid(v); setSel([]); }} filter={x => x.sessions.length > 0} className="md:max-w-md" /></div>
      {t && <p className="mt-2 text-ink-variant">Rule: attendance ≥ {t.completion.minAttendance}%, score ≥ {t.completion.passMark}%{t.completion.requireSurvey ? ', survey submitted' : ''}.</p>}
      <div className="mt-4 flex flex-wrap gap-2">
        <Button size="lg" disabled={!eligible.length && !sel.length} onClick={() => { if (!sel.length) setSel(eligible.map(e => e.u.id)); setConfirmIssue(true); }}>{sel.length ? `Issue ${sel.length} selected` : 'Issue eligible'}</Button>
      </div>
      <div className="mt-5 grid gap-3 md:grid-cols-2">
        <div><p className="eyebrow mb-1.5">Search</p><SearchInput value={q} onChange={setQ} placeholder="Name or certificate ID" /></div>
        <div><p className="eyebrow mb-1.5">Filter</p><Select aria-label="Status" value={status} onChange={e => setStatus(e.target.value)}><option value="all">All statuses</option><option value="issued">Issued</option><option value="eligible">Eligible</option><option value="pending">Not eligible</option><option value="revoked">Revoked</option></Select></div>
      </div>
      <Card className="mt-4">
        <div className="hidden grid-cols-[2fr_1.4fr_1.4fr_1fr_auto] gap-3 rounded-md bg-surface-high px-3 py-2.5 md:grid">{['Trainee', 'Certificate ID', 'Result', 'Status'].map(h => <p key={h} className="eyebrow">{h}</p>)}<span className="w-16" /></div>
        {shown.length === 0 ? <Empty title="No certificates to show" /> : <ul>{shown.map(({ u, c, cert }) => (
          <li key={u.id} className="grid grid-cols-[1fr_auto] items-center gap-x-3 gap-y-1 border-b border-outline-variant px-1 py-2.5 last:border-0 md:grid-cols-[2fr_1.4fr_1.4fr_1fr_auto] md:px-3">
            <div className="flex min-w-0 items-center gap-2">{!cert || cert.status === 'revoked' ? <Checkbox checked={sel.includes(u.id)} onChange={v => setSel(v ? [...sel, u.id] : sel.filter(x => x !== u.id))} label={<span className="sr-only">Select {u.name}</span>} /> : null}<p className="truncate font-bold">{u.name}</p></div>
            <p className="num col-start-1 truncate text-ink-variant md:col-start-auto">{cert?.code ?? '—'}</p>
            <p className="num col-start-1 text-[11px] text-ink-variant md:col-start-auto">Attendance {c.attendancePct}% · Score {c.score === null ? '—' : c.score + '%'}</p>
            <div className="col-start-1 md:col-start-auto">{cert ? <Badge tone={cert.status === 'valid' ? 'ok' : 'bad'}>{cert.status === 'valid' ? 'Issued' : 'Revoked'}</Badge> : c.eligible ? <Badge tone="ok">Eligible</Badge> : <Badge tone="warn">Not eligible</Badge>}</div>
            <div className="col-start-2 row-start-1 flex w-16 justify-end md:col-start-auto md:row-start-auto">
              <button aria-label={`Preview certificate for ${u.name}`} onClick={() => setPrev(u.id)} className="size-8 rounded-md hover:bg-surface-low inline-flex items-center justify-center"><Eye className="size-3.5" /></button>
              {cert?.status === 'valid' && <button aria-label={`Revoke certificate for ${u.name}`} onClick={() => setRev(cert.id)} className="size-8 rounded-md text-error hover:bg-surface-low inline-flex items-center justify-center"><Ban className="size-3.5" /></button>}
            </div>
          </li>))}</ul>}
      </Card>
      <Modal open={confirmIssue} onClose={() => setConfirmIssue(false)} title="Issue certificates" footer={<><Button variant="secondary" onClick={() => setConfirmIssue(false)}>Cancel</Button><Button disabled={!sel.length} onClick={issue}>Issue certificates</Button></>}>
        <p className="font-bold">{t?.title} · {sel.length} trainee(s)</p><p className="mt-3 text-sm">Each selected trainee gets a certificate with a verification code and an email.</p>
      </Modal>
      <Modal open={!!pu} onClose={() => setPrev(null)} title="Certificate preview" wide>{pu && t && <CertificatePreview name={pu.name} training={t.title} dates={`${fdate(t.startDate)} – ${fdate(t.endDate)}`} code={data.certificates.find(c => c.trainingId === tid && c.userId === pu.id)?.code ?? 'DBH-XXXX-XXXX'} issued={data.certificates.find(c => c.trainingId === tid && c.userId === pu.id)?.issuedAt ?? '2026-12-16'} revoked={data.certificates.find(c => c.trainingId === tid && c.userId === pu.id)?.status === 'revoked'} />}</Modal>
      <Confirm open={!!rev} onClose={() => setRev(null)} danger title="Revoke this certificate?" confirmLabel="Revoke" body="Public verification will show it as revoked. You can issue a new one later." onConfirm={() => { update(d => { const c = d.certificates.find(x => x.id === rev)!; c.status = 'revoked'; logAudit(d, me!.name, 'certificate.revoked', c.code); }); toast('Certificate revoked', 'info'); }} />
    </div>
  );
}
