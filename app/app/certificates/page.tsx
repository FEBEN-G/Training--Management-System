'use client';
import { Tx } from '@/components/tx';
import { useState } from 'react';
import { useApp } from '@/lib/providers';
import { completionOf } from '@/lib/logic';
import { fdate } from '@/lib/format';
import { Badge, Banner, Button, Card, CopyButton, Empty, LinkButton, Modal, PageHeader, Progress, SectionTitle } from '@/components/ui';
import { CertificatePreview } from '@/components/certificate';
import { QR, useOrigin } from '@/components/training';

export default function Certificates() {
  const { data, me, t } = useApp(); const origin = useOrigin(); const [prev, setPrev] = useState<string | null>(null);
  const mine = data.certificates.filter(c => c.userId === me?.id && c.status === 'valid');
  const inprog = data.registrations.filter(r => r.userId === me?.id && r.status === 'approved' && !mine.some(c => c.trainingId === r.trainingId) && data.trainings.find(x => x.id === r.trainingId)!.sessions.length > 0);
  return (
    <div>
      <PageHeader title={t('nav.certificates', 'My certificates')} sub="Preview, verify and download your earned certificates." />
      {mine.length === 0 && inprog.length === 0 && <Empty title={t('empty.certs', 'No certificates yet')} sub="Finish a training to earn your first certificate. It will appear here." action={<LinkButton href="/app">Browse trainings</LinkButton>} />}
      <div className="space-y-5">
        {mine.map(c => { const tr = data.trainings.find(x => x.id === c.trainingId)!; const url = `${origin}/verify-certificate?code=${c.code}`; const hasFb = data.feedback.some(x => x.trainingId === tr.id && x.userId === me!.id); return (
          <div key={c.id} className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_330px]">
            <Card>
              <p className="eyebrow border-b border-outline-variant pb-3">DBH Training</p>
              <p className="eyebrow mt-3"><Tx>{"Certificate of completion"}</Tx></p>
              <p className="mt-2 text-[28px] leading-9 md:text-[40px] md:leading-[52px] font-bold">{me!.name}</p>
              <p className="mt-2 text-sm font-bold">Completed {tr.title}</p>
              <p className="num mt-2 border-b border-outline-variant pb-3 text-ink-variant">{fdate(tr.startDate)} – {fdate(tr.endDate)} · {tr.venue}</p>
              <div className="mt-3 flex items-center justify-between gap-3"><div><p className="num eyebrow">{c.code}</p><Badge tone="ok" className="mt-1">Verified</Badge></div><QR value={url} size={64} /></div>
              <div className="mt-4 flex flex-wrap gap-2"><Button variant="secondary" onClick={() => setPrev(c.id)}>Preview</Button><Button onClick={() => { setPrev(c.id); setTimeout(() => window.print(), 400); }}>Download PDF</Button><CopyButton text={url} label="Copy link" /></div>
              <LinkButton href={`/verify-certificate?code=${c.code}`} variant="ghost" size="sm" className="-ml-3 mt-2">Verify by code</LinkButton>
            </Card>
            <Card><h2 className="text-lg font-bold">{tr.title}</h2><p className="mt-3 border-b border-outline-variant pb-3 text-ink-variant"><Tx>{"Share your verification code with an employer or training partner."}</Tx></p>
              {tr.surveyOpen && !hasFb ? <LinkButton href={`/app/feedback/${tr.id}`} variant="secondary" className="mt-3">Leave feedback →</LinkButton> : <p className="mt-3 text-ink-variant">Issued {fdate(c.issuedAt)}.</p>}</Card>
            <Modal open={prev === c.id} onClose={() => setPrev(null)} title="Certificate preview" wide><CertificatePreview name={me!.name} training={tr.title} dates={`${fdate(tr.startDate)} – ${fdate(tr.endDate)}`} code={c.code} issued={c.issuedAt} /></Modal>
          </div>); })}
      </div>
      {inprog.length > 0 && (
        <section className="mt-8"><SectionTitle title="In progress" sub="What you need to earn the certificate." />
          <div className="grid gap-4 md:grid-cols-2">{inprog.map(r => { const tr = data.trainings.find(x => x.id === r.trainingId)!; const c = completionOf(data, tr.id, me!.id); const upcoming = new Date(tr.startDate) > new Date('2026-12-16'); return (
            <Card key={r.id}><h3 className="font-extrabold">{tr.title}</h3>
              {upcoming ? <p className="mt-2 text-ink-variant">Starts {fdate(tr.startDate)}. Attendance and results will show here.</p> : <>
                <div className="mt-3 space-y-3"><div><div className="mb-1 flex justify-between text-[13px]"><span><Tx>{"Attendance"}</Tx></span><span className="num font-semibold">{c.attendancePct}% <span className="text-ink-variant">of {tr.completion.minAttendance}% needed</span></span></div><Progress value={c.attendancePct} tone={c.attendancePct >= tr.completion.minAttendance ? 'ok' : 'warn'} label="Attendance" /></div>
                  <div className="flex justify-between text-[13px]"><span><Tx>{"Results"}</Tx></span><span className="num font-semibold">{c.score === null ? 'Not graded yet' : `${c.score}%`}</span></div></div>
                {tr.completion.requireSurvey && !c.survey && <div className="mt-3"><Banner tone="info" action={<LinkButton href={`/app/feedback/${tr.id}`} size="sm" variant="secondary">Give feedback</LinkButton>}>The survey is required for your certificate.</Banner></div>}</>}
            </Card>); })}</div></section>)}
    </div>
  );
}
