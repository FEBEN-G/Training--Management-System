'use client';
import { useState } from 'react';
import { useApp } from '@/lib/providers';
import { fdate } from '@/lib/format';
import { Button, Card, Empty, PageHeader, Stat } from '@/components/ui';
import { HBars, TrainingSelect, downloadCsv } from '@/components/admin';

const avg = (a: number[]) => a.length ? Math.round(a.reduce((x, y) => x + y, 0) / a.length * 10) / 10 : 0;
export default function FeedbackResults() {
  const { data } = useApp();
  const [tid, setTid] = useState(data.trainings.find(t => data.feedback.some(f => f.trainingId === t.id))?.id ?? data.trainings[0].id);
  const fb = data.feedback.filter(f => f.trainingId === tid); const t = data.trainings.find(x => x.id === tid)!;
  const approved = data.registrations.filter(r => r.trainingId === tid && r.status === 'approved').length;
  return (
    <div>
      <PageHeader title="Feedback results" sub="Understand the learner experience across content, delivery, and facilities." />
      <p className="eyebrow mb-1.5">Training</p>
      <TrainingSelect value={tid} onChange={setTid} className="md:max-w-md" />
      {fb.length === 0 ? <Card className="mt-4"><Empty title="No feedback yet" sub={t.surveyOpen ? 'The survey is open. Responses will appear here.' : 'Open the survey in the training’s “Certificate rule” tab.'} /></Card> : (
        <>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            <Stat label="Responses" value={fb.length} sub={`Of ${approved} enrolled`} />
            <Stat label="Average rating" value={`${avg(fb.map(f => f.rating))} / 5`} sub="Overall satisfaction" />
            <Stat label="Response rate" value={`${Math.round(fb.length / Math.max(1, approved) * 100)}%`} sub={`${fb.filter(x => x.recommend >= 7).length} would recommend it`} />
          </div>
          <div className="mt-4 grid items-start gap-4 lg:grid-cols-2">
            <Card><h2 className="text-base font-bold">Ratings by category</h2><p className="mb-4 mt-1 text-ink-variant">Average score · out of 5</p><HBars scale={5} items={[{ label: 'Content relevance', value: avg(fb.map(f => f.content)) }, { label: 'Trainer delivery', value: avg(fb.map(f => f.trainer)) }, { label: 'Materials', value: avg(fb.map(f => f.materials)) }, { label: 'Venue & facilities', value: avg(fb.map(f => f.venue)) }]} /></Card>
            <Card><h2 className="text-base font-bold">Recent comments</h2><p className="mt-1 text-ink-variant">Learner responses</p>
              <ul className="mt-3 space-y-3">{fb.filter(x => x.comment).slice(0, 6).map(x => <li key={x.id}><p className="font-bold">“{x.comment}”</p><p className="mt-0.5 text-ink-variant">{x.anonymous ? 'Anonymous' : data.users.find(u => u.id === x.userId)?.name} · {x.rating} / 5 · {fdate(x.at)}</p></li>)}</ul></Card>
          </div>
          {(t.surveyQuestions ?? []).filter(q => q.trim()).map(q => { const answers = fb.map(x => x.extra?.[q]).filter(x => !!x?.trim()); return <Card key={q} className="mt-4"><h2 className="text-sm font-bold">{q}</h2>{answers.length ? <ul className="mt-2 space-y-1.5">{answers.map((a, i) => <li key={i}>“{a}”</li>)}</ul> : <p className="mt-2 text-ink-variant">No answers yet.</p>}</Card>; })}
          <Button size="lg" className="mt-4" onClick={() => downloadCsv('feedback.csv', [['Date', 'Name', 'Rating', 'Content', 'Trainer', 'Materials', 'Venue', 'Recommend', 'Comment'], ...fb.map(x => [fdate(x.at), x.anonymous ? 'Anonymous' : data.users.find(u => u.id === x.userId)?.name ?? '', x.rating, x.content, x.trainer, x.materials, x.venue, x.recommend, x.comment ?? ''])])}>Export results</Button>
        </>)}
    </div>
  );
}
