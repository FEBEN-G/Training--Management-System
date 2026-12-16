'use client';
import { Tx } from '@/components/tx';
import { useParams } from 'next/navigation';
import { useState } from 'react';
import { useApp } from '@/lib/providers';
import { todayIso, uid } from '@/lib/format';
import { Badge, Banner, Button, Card, Checkbox, Field, LinkButton, NotFound, PageHeader, Textarea, cn } from '@/components/ui';

function Scale({ value, onChange, label, from = 1, to = 5 }: { value: number | null; onChange: (n: number) => void; label: string; from?: number; to?: number }) {
  return (
    <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-1.5">
      {Array.from({ length: to - from + 1 }, (_, i) => i + from).map(n => <button key={n} type="button" role="radio" aria-checked={value === n} onClick={() => onChange(n)} className={cn('num size-10 rounded-lg border text-sm font-bold', value === n ? 'border-primary bg-primary text-on-primary' : 'border-ink hover:bg-surface-low')}>{n}</button>)}
    </div>
  );
}

export default function Feedback() {
  const { id } = useParams<{ id: string }>(); const { data, me, update, toast } = useApp();
  const t = data.trainings.find(x => x.id === id);
  const reg = data.registrations.find(r => r.trainingId === id && r.userId === me?.id && r.status === 'approved');
  const [v, setV] = useState({ rating: 0, content: 0, trainer: 0, venue: 0, materials: 0 }); const [nps, setNps] = useState<number | null>(null); const [comment, setComment] = useState(''); const [anon, setAnon] = useState(false); const [err, setErr] = useState('');
  const [done, setDone] = useState(false); const [extra, setExtra] = useState<Record<string, string>>({});
  if (!t || !reg) return <NotFound what="survey" href="/app/registrations" label="My registrations" />;
  const already = data.feedback.some(f => f.trainingId === id && f.userId === me!.id);
  if (done || already) return (
    <div className="mx-auto max-w-md py-10"><Card className="text-center"><Badge tone="ok">Saved</Badge><h1 className="mt-3 text-xl font-bold"><Tx>{"Thank you for your feedback."}</Tx></h1><p className="mt-2 text-ink-variant"><Tx>{"It helps us improve the next cohort."}</Tx></p><LinkButton href="/app/certificates" className="mt-5">See my certificates →</LinkButton></Card></div>);
  if (!t.surveyOpen) return <div className="mx-auto max-w-lg py-10"><Banner tone="info" title="The survey is not open yet">It opens after the last session.</Banner></div>;
  const rows: [keyof typeof v, string][] = [['rating', 'Overall experience'], ['content', 'Content'], ['trainer', 'Trainer'], ['venue', 'Venue and setup'], ['materials', 'Materials']];
  const submit = () => {
    if (v.rating === 0 || nps === null) { setErr('Please rate your overall experience and choose how likely you are to recommend.'); return; }
    update(d => { d.feedback.push({ id: uid('fb'), trainingId: t.id, userId: me!.id, rating: v.rating, content: v.content || v.rating, trainer: v.trainer || v.rating, venue: v.venue || v.rating, materials: v.materials || v.rating, recommend: nps, comment, anonymous: anon, at: todayIso(), extra }); });
    toast('Thank you for your feedback'); setDone(true);
  };
  return (
    <div>
      <PageHeader back={{ href: '/app/certificates', label: 'Certificates' }} title="Training feedback" sub="Tell us what worked and what we can improve." />
      <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_330px]">
        <Card>
          <h2 className="text-base font-bold">{t.title}</h2><p className="mt-1 text-ink-variant"><Tx>{"Your responses help improve the next cohort."}</Tx></p>
          {err && <div className="mt-3"><Banner tone="bad">{err}</Banner></div>}
          <div className="mt-4 space-y-4">
            {rows.map(([k, l]) => <Field key={k} label={l} required={k === 'rating'}><Scale label={l} value={v[k]} onChange={n => setV({ ...v, [k]: n })} /></Field>)}
            <Field label="How likely are you to recommend it? (0 to 10)" required><Scale label="Recommend 0 to 10" from={0} to={10} value={nps} onChange={setNps} /></Field>
            <Field label="What could we improve?" htmlFor="c" help="Optional"><Textarea id="c" value={comment} onChange={e => setComment(e.target.value)} /></Field>
            {(t.surveyQuestions ?? []).filter(q => q.trim()).map(q => <Field key={q} label={q} help="Optional"><Textarea value={extra[q] ?? ''} onChange={e => setExtra({ ...extra, [q]: e.target.value })} /></Field>)}
            <Checkbox checked={anon} onChange={setAnon} label="Send this anonymously. DBH will not see my name." />
            <div className="flex justify-between gap-3"><LinkButton href="/app/certificates" variant="ghost">← Back</LinkButton><Button onClick={submit}>Send feedback →</Button></div>
          </div>
        </Card>
        <Card><p className="eyebrow"><Tx>{"About this survey"}</Tx></p><p className="mt-3 text-sm text-ink-variant"><Tx>{"Feedback is summarized across participants and is not shown on your certificate."}</Tx></p></Card>
      </div>
    </div>
  );
}
