'use client';
import { useParams, useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowUp, Pencil, Trash2 } from 'lucide-react';
import { useApp } from '@/lib/providers';
import { logAudit, seatsTaken, approvedUsers, queueMessage } from '@/lib/logic';
import { etb, fdate, slugify, uid } from '@/lib/format';
import type { FormField, Material, Session, Training, FieldType } from '@/lib/types';
import { Badge, Banner, Button, Card, Confirm, CopyButton, Empty, Field, Input, LinkButton, Modal, NotFound, PageHeader, Segmented, Select, Tabs, Textarea, Toggle, cn } from '@/components/ui';
import { DynamicForm } from '@/components/dynamic-form';
import { BannerUpload } from '@/components/banner-upload';
import { QR, useOrigin } from '@/components/training';

const TYPES: { v: FieldType; l: string }[] = [{ v: 'text', l: 'Short text' }, { v: 'textarea', l: 'Long text' }, { v: 'number', l: 'Number' }, { v: 'date', l: 'Date' }, { v: 'select', l: 'Dropdown' }, { v: 'multiselect', l: 'Multiple choice' }, { v: 'yesno', l: 'Yes / No' }, { v: 'file', l: 'File upload' }];
const blank = (): Training => ({ id: uid('t'), slug: '', title: '', description: '', categoryId: 'c-tot', mode: 'In person', venue: '', language: 'English', audience: '', outcomes: [''], fee: 0, capacity: 30, startDate: '', endDate: '', deadline: '', status: 'draft', visibility: 'draft', tone: Math.floor(Math.random() * 8), allowGroup: true, groupMin: 3, groupMax: 20, discountFrom: 5, discountPct: 10, form: [], sessions: [], trainerIds: [], materials: [], completion: { minAttendance: 75, passMark: 60, requireSurvey: false }, surveyOpen: false, reminders: { d3: true, d1: true, morning: false }, sources: {} });

export default function TrainingEditor() {
  const { id } = useParams<{ id: string }>(); const router = useRouter(); const { data, me, update, toast } = useApp();
  const isNew = id === 'new'; const orig = isNew ? null : data.trainings.find(x => x.id === id);
  const [t, setT] = useState<Training | null>(null); const [tab, setTab] = useState('details'); const [dirty, setDirty] = useState(isNew); const [errs, setErrs] = useState<Record<string, string>>({}); const [askPublish, setAskPublish] = useState(false);
  useEffect(() => { if (!dirty) return; const warn = (e: BeforeUnloadEvent) => e.preventDefault(); window.addEventListener('beforeunload', warn); return () => window.removeEventListener('beforeunload', warn); }, [dirty]);
  useEffect(() => { setT(isNew ? blank() : orig ? structuredClone(orig) : null); }, [isNew, orig?.id]); // eslint-disable-line
  if (!isNew && !orig) return <NotFound what="training" href="/admin/trainings" label="Trainings" />;
  if (!t) return null;
  const set = (p: Partial<Training>) => { setT(cur => cur && { ...cur, ...p }); setDirty(true); };
  const taken = isNew ? 0 : seatsTaken(data, t.id);
  const save = (publish?: boolean, sure?: boolean) => {
    const e: Record<string, string> = {};
    if (!t.title.trim()) e.title = 'Enter a title.'; if (!t.startDate) e.startDate = 'Choose a start date.'; if (!t.endDate) e.endDate = 'Choose an end date.'; if (t.endDate && t.startDate && t.endDate < t.startDate) e.endDate = 'End date is before the start.';
    if (!t.deadline) e.deadline = 'Set a registration deadline.'; if (t.fee < 0 || isNaN(t.fee)) e.fee = 'Enter the fee.'; if (t.capacity < Math.max(1, taken)) e.capacity = `Capacity cannot be below the ${taken} confirmed seats.`;
    if (publish && !t.venue.trim()) e.venue = 'Add a venue before publishing.'; if (publish && !sure && t.form.length === 0) { setAskPublish(true); return; }
    setErrs(e); if (Object.keys(e).length) { setTab('details'); toast('Fix the highlighted fields first', 'err'); return; }
    const next: Training = { ...t, title: t.title.trim(), slug: t.slug || slugify(t.title) + '-' + Math.random().toString(36).slice(2, 5), outcomes: t.outcomes.filter(o => o.trim()), ...(publish ? { status: 'open' as const, visibility: t.visibility === 'draft' ? 'public' as const : t.visibility } : {}) };
    const moved = !!orig && next.sessions.some(s => { const o = orig.sessions.find(x => x.id === s.id); return !!o && (o.date !== s.date || o.start !== s.start || o.end !== s.end || o.venue !== s.venue); });
    update(d => {
      if (moved) approvedUsers(d, next.id).forEach(u => { if (u.email) queueMessage(d, 'email', u.email, `Schedule changed — ${next.title}`); if (u.phone && !u.smsOptOut) queueMessage(d, 'sms', u.phone, `DBH: The schedule for ${next.title} has changed. Please check your training page.`); });
      const i = d.trainings.findIndex(x => x.id === next.id); if (i >= 0) d.trainings[i] = next; else d.trainings.unshift(next); logAudit(d, me!.name, publish ? 'training.published' : isNew ? 'training.created' : 'training.updated', next.title); });
    toast(publish ? 'Published. The share link is live.' : moved ? 'Saved. Approved trainees were told about the new time.' : 'Saved'); setDirty(false);
    if (isNew) router.replace(`/admin/trainings/${next.id}`); else setT(next);
  };
  const tabs = [{ id: 'details', label: 'Details' }, { id: 'form', label: 'Registration form', badge: t.form.length }, { id: 'schedule', label: 'Schedule', badge: t.sessions.length }, { id: 'materials', label: 'Materials', badge: t.materials.length }, { id: 'completion', label: 'Certificate rule' }, { id: 'survey', label: 'Survey' }, { id: 'reminders', label: 'Reminders' }, { id: 'share', label: 'Share' }];
  return (
    <div className="pb-28 lg:pb-8">
      <PageHeader back={{ href: '/admin/trainings', label: 'Trainings' }} title={isNew ? 'New training' : t.title || 'Untitled'} sub={isNew ? 'Start with the basics. You can publish when the form and schedule are ready.' : `${t.startDate ? `${fdate(t.startDate)} – ${fdate(t.endDate)}` : 'Dates not set'} · ${taken} of ${t.capacity} seats confirmed`}
        actions={<>{t.status === 'open' || t.status === 'closed' ? <Select aria-label="Status" value={t.status} onChange={e => set({ status: e.target.value as Training['status'] })} className="w-36"><option value="open">Open</option><option value="closed">Closed</option><option value="completed">Completed</option></Select> : <Badge tone={t.status === 'draft' ? 'neutral' : 'info'}>{t.status}</Badge>}{t.status === 'draft' && <Button onClick={() => save(true)}>Publish</Button>}</>} />
      <Confirm open={askPublish} onClose={() => setAskPublish(false)} title="Publish without questions?" body="This training has no registration questions. Trainees will only give their name, contact and payment." confirmLabel="Publish" onConfirm={() => save(true, true)} />
      <Tabs tabs={tabs} value={tab} onChange={setTab} />
      <div className="mt-5">
        {tab === 'details' && <><DetailsTab t={t} set={set} errs={errs} cats={data.categories} /><div className="mt-4 flex flex-wrap gap-2"><Button size="lg" onClick={() => save()}>{t.status === 'draft' ? 'Save draft' : 'Save changes'}</Button><LinkButton href="/admin/trainings" variant="secondary" size="lg">Training list</LinkButton></div></>}
        {tab === 'form' && <FormTab t={t} set={set} />}
        {tab === 'schedule' && <ScheduleTab t={t} set={set} />}
        {tab === 'materials' && <MaterialsTab t={t} set={set} />}
        {tab === 'completion' && <><CompletionTab t={t} set={set} /><div className="mt-4 flex flex-wrap gap-2"><Button size="lg" onClick={() => save()}>Save rule</Button><LinkButton href="/admin/certificates" variant="secondary" size="lg">Issue certificates</LinkButton></div></>}
        {tab === 'survey' && <SurveyTab t={t} set={set} />}
        {tab === 'reminders' && <RemindersTab t={t} set={set} />}
        {tab === 'share' && (isNew || t.status === 'draft' ? <Banner tone="info" title="Publish first">Sharing links and QR codes are available after you publish this training.</Banner> : <ShareTab t={t} set={set} />)}
      </div>
      <div className={cn('fixed inset-x-0 bottom-16 z-20 border-t border-outline-variant bg-surface px-4 py-3 lg:sticky lg:bottom-4 lg:mt-6 lg:rounded-xl lg:border lg:shadow-float', !dirty && 'hidden')}>
        <div className="flex items-center gap-3"><p className="hidden flex-1 text-ink-variant lg:block">Unsaved changes</p>{!isNew && <Button variant="secondary" onClick={() => { setT(structuredClone(orig!)); setDirty(false); setErrs({}); }}>Discard</Button>}<Button className="flex-1 lg:flex-none" onClick={() => save()}>Save</Button>{t.status === 'draft' && <Button variant="secondary" className="hidden sm:inline-flex" onClick={() => save(true)}>Save and publish</Button>}</div></div>
    </div>
  );
}

type TabP = { t: Training; set: (p: Partial<Training>) => void };

function DetailsTab({ t, set, errs, cats }: TabP & { errs: Record<string, string>; cats: { id: string; name: string }[] }) {
  const { data } = useApp();
  const num = (v: string) => Number(v.replace(/\D/g, ''));
  return (
    <div className="space-y-4">
      <Card>
        <h2 className="text-base font-bold">Training banner</h2>
        <p className="mb-3 mt-1 text-ink-variant">Shown on the training card and at the top of its page. Press Save to keep a new banner.</p>
        <BannerUpload value={t.banner} onChange={banner => set({ banner })} />
      </Card>

      <Card className="space-y-4">
        <div><h2 className="text-base font-bold">Training details</h2><p className="mt-1 text-ink-variant">Set the core information trainees see in the catalog.</p></div>
        <Field label="Training title" required error={errs.title} htmlFor="ti"><Input id="ti" value={t.title} onChange={e => set({ title: e.target.value })} error={!!errs.title} /></Field>
        <Field label="Description" htmlFor="de"><Textarea id="de" value={t.description} onChange={e => set({ description: e.target.value })} /></Field>
        <div className="grid gap-3 sm:grid-cols-3">
          <Field label="Delivery mode"><Select value={t.mode} onChange={e => set({ mode: e.target.value as Training['mode'] })}><option>In person</option><option>Online</option><option>Hybrid</option></Select></Field>
          <Field label="Location" error={errs.venue}><Input value={t.venue} onChange={e => set({ venue: e.target.value })} error={!!errs.venue} /></Field>
          <Field label="Fee (ETB)" error={errs.fee}><Input className="num" inputMode="numeric" value={t.fee || ''} onChange={e => set({ fee: num(e.target.value) })} error={!!errs.fee} /></Field>
        </div>
        <Field label="Lead trainer"><Select value={t.trainerIds[0] ?? ''} onChange={e => set({ trainerIds: e.target.value ? [e.target.value, ...t.trainerIds.filter(x => x !== e.target.value)] : t.trainerIds.slice(1) })}><option value="">To be confirmed</option>{data.trainers.map(x => <option key={x.id} value={x.id}>{x.name}</option>)}</Select></Field>
      </Card>

      <Card className="space-y-4"><h2 className="text-base font-bold">Dates and seats</h2>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <Field label="Start date" required error={errs.startDate}><Input type="date" value={t.startDate} onChange={e => set({ startDate: e.target.value })} error={!!errs.startDate} /></Field>
          <Field label="End date" required error={errs.endDate}><Input type="date" value={t.endDate} onChange={e => set({ endDate: e.target.value })} error={!!errs.endDate} /></Field>
          <Field label="Registration deadline" required error={errs.deadline}><Input type="date" value={t.deadline} onChange={e => set({ deadline: e.target.value })} error={!!errs.deadline} /></Field>
          <Field label="Seats" error={errs.capacity}><Input className="num" inputMode="numeric" value={t.capacity || ''} onChange={e => set({ capacity: num(e.target.value) })} error={!!errs.capacity} /></Field>
        </div>
      </Card>

      <Card className="space-y-4"><h2 className="text-base font-bold">Catalog information</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Category"><Select value={t.categoryId} onChange={e => set({ categoryId: e.target.value })}>{cats.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</Select></Field>
          <Field label="Language of delivery"><Select value={t.language} onChange={e => set({ language: e.target.value })}><option>English</option><option>አማርኛ</option><option>English and አማርኛ</option><option>Afaan Oromoo</option></Select></Field>
        </div>
        <Field label="Who it is for"><Input value={t.audience} onChange={e => set({ audience: e.target.value })} /></Field>
        <Field label="What participants will learn" help="One outcome per line."><Textarea value={t.outcomes.join('\n')} onChange={e => set({ outcomes: e.target.value.split('\n') })} /></Field>
      </Card>

      <Card className="space-y-4"><h2 className="text-base font-bold">Visibility and groups</h2>
        <Field label="Who can find it"><Segmented value={t.visibility === 'draft' ? 'public' : t.visibility} onChange={v => set({ visibility: v })} options={[{ value: 'public', label: 'Public' }, { value: 'link', label: 'Link only' }]} className="w-full sm:w-72" /></Field>
        <p className="text-ink-variant">{t.visibility === 'link' ? 'Hidden from the catalog. Only people with the link can see and register.' : 'Listed on the home page and in the catalog once published.'}</p>
        <Toggle checked={t.allowGroup} onChange={v => set({ allowGroup: v })} label="Allow group registration" sub="Organizations can register several people at once." />
        {t.allowGroup && <div className="grid grid-cols-2 gap-3 sm:grid-cols-4"><Field label="Min people"><Input className="num" inputMode="numeric" value={t.groupMin} onChange={e => set({ groupMin: num(e.target.value) })} /></Field><Field label="Max people"><Input className="num" inputMode="numeric" value={t.groupMax} onChange={e => set({ groupMax: num(e.target.value) })} /></Field><Field label="Discount from"><Input className="num" inputMode="numeric" value={t.discountFrom} onChange={e => set({ discountFrom: num(e.target.value) })} /></Field><Field label="Discount %"><Input className="num" inputMode="numeric" value={t.discountPct} onChange={e => set({ discountPct: num(e.target.value) })} /></Field></div>}
      </Card>
    </div>
  );
}

function FormTab({ t, set }: TabP) {
  const { data, update, toast, me } = useApp();
  const [edit, setEdit] = useState<FormField | null>(null); const [ans, setAns] = useState<Record<string, string>>({}); const [tplName, setTplName] = useState<string | null>(null); const [del, setDel] = useState<string | null>(null);
  const move = (i: number, d: number) => { const a = [...t.form]; const j = i + d; if (j < 0 || j >= a.length) return; [a[i], a[j]] = [a[j], a[i]]; set({ form: a }); };
  const saveField = (f: FormField) => { const i = t.form.findIndex(x => x.id === f.id); set({ form: i >= 0 ? t.form.map(x => x.id === f.id ? f : x) : [...t.form, f] }); setEdit(null); };
  const add = (type: FieldType) => setEdit({ id: uid('f'), label: '', type, required: false, ...(type === 'select' || type === 'multiselect' ? { options: [] } : {}) });
  return (
    <div className="grid items-start gap-4 lg:grid-cols-2 xl:grid-cols-3">
      <Card>
        <h2 className="text-base font-bold">Field library</h2><p className="mt-2 text-ink-variant">Choose a field type to add it to the form.</p>
        <div className="mt-3 grid grid-cols-2 gap-2 lg:grid-cols-1">{TYPES.map(x => <button key={x.v} onClick={() => add(x.v)} className="h-9 rounded-lg border border-outline-variant px-3 text-sm font-bold hover:border-ink">+ {x.l}</button>)}</div>
        <p className="eyebrow mb-1.5 mt-4">Templates</p>
        <Select aria-label="Load template" value="" onChange={e => { const tp = data.templates.find(x => x.id === e.target.value); if (tp) { set({ form: tp.fields.map(x => ({ ...x, id: uid('f') })) }); toast('Template loaded'); } }}><option value="">Load a template…</option>{data.templates.map(x => <option key={x.id} value={x.id}>{x.name}</option>)}</Select>
        <Button variant="secondary" size="sm" className="mt-2" disabled={!t.form.length} onClick={() => setTplName(`${t.title || 'Training'} form`)}>Save as template</Button>
        <Modal open={tplName !== null} onClose={() => setTplName(null)} title="Save as template" footer={<><Button variant="secondary" onClick={() => setTplName(null)}>Cancel</Button><Button disabled={!tplName?.trim()} onClick={() => { const n = tplName!.trim(); update(d => { d.templates.push({ id: uid('tpl'), name: n, fields: structuredClone(t.form) }); logAudit(d, me!.name, 'template.saved', n); }); setTplName(null); toast('Template saved'); }}>Save</Button></>}><Field label="Template name"><Input value={tplName ?? ''} onChange={e => setTplName(e.target.value)} /></Field></Modal>
      </Card>
      <Card>
        <h2 className="text-base font-bold">Registration form</h2><p className="mt-2 text-ink-variant">Name, email and mobile come from the profile.</p>
        {t.form.length === 0 ? <div className="mt-3 rounded-lg border border-dashed border-outline p-8 text-center text-ink-variant">+ Add a field from the library</div> : (
          <ol className="mt-3 space-y-3">{t.form.map((x, i) => (
            <li key={x.id}>
              <p className="eyebrow mb-1.5 break-words">{i + 1}. {x.label || 'Untitled question'}</p>
              <div className="rounded-lg border border-outline-variant p-2">
                <p className="px-1 pb-1.5 text-ink-variant">{x.required ? 'Required' : 'Optional'} · {TYPES.find(y => y.v === x.type)?.l.toLowerCase()}{x.showIf ? ' · conditional' : ''}{x.labelAm ? ' · አማርኛ' : ''}</p>
                <div className="flex justify-end gap-1">
                  <button aria-label="Move up" disabled={i === 0} onClick={() => move(i, -1)} className="size-8 rounded-md hover:bg-surface-low disabled:opacity-30 inline-flex items-center justify-center"><ArrowUp className="size-3.5" /></button>
                  <button aria-label="Move down" disabled={i === t.form.length - 1} onClick={() => move(i, 1)} className="size-8 rounded-md hover:bg-surface-low disabled:opacity-30 inline-flex items-center justify-center"><ArrowDown className="size-3.5" /></button>
                  <button aria-label="Edit question" onClick={() => setEdit(x)} className="size-8 rounded-md hover:bg-surface-low inline-flex items-center justify-center"><Pencil className="size-3.5" /></button>
                  <button aria-label="Delete question" onClick={() => setDel(x.id)} className="size-8 rounded-md text-error hover:bg-surface-low inline-flex items-center justify-center"><Trash2 className="size-3.5" /></button>
                </div>
              </div>
            </li>))}</ol>)}
      </Card>
      <Card className="lg:col-span-2 xl:col-span-1">
        <h2 className="text-base font-bold">Live preview</h2><p className="mb-3 mt-2 text-ink-variant">What trainees will see</p>
        {t.form.length ? <DynamicForm fields={t.form} answers={ans} onChange={setAns} /> : <p className="text-ink-variant">Questions you add appear here.</p>}
      </Card>
      {edit && <FieldModal field={edit} others={t.form.filter(f => f.id !== edit.id && ['yesno', 'select'].includes(f.type))} onClose={() => setEdit(null)} onSave={saveField} />}
      <Confirm open={!!del} onClose={() => setDel(null)} danger title="Delete this question?" confirmLabel="Delete" body="Answers already collected stay on existing registrations." onConfirm={() => { set({ form: t.form.filter(f => f.id !== del && f.showIf?.fieldId !== del) }); }} />
    </div>
  );
}

function FieldModal({ field, others, onClose, onSave }: { field: FormField; others: FormField[]; onClose: () => void; onSave: (f: FormField) => void }) {
  const [f, setF] = useState<FormField>(field); const [err, setErr] = useState('');
  const hasOpts = f.type === 'select' || f.type === 'multiselect'; const cond = others.find(o => o.id === f.showIf?.fieldId);
  const save = () => { if (!f.label.trim()) return setErr('Write the question.'); if (hasOpts && (f.options ?? []).filter(Boolean).length < 2) return setErr('Add at least two options.'); onSave({ ...f, options: hasOpts ? (f.options ?? []).map(o => o.trim()).filter(Boolean) : undefined }); };
  return (
    <Modal open onClose={onClose} title={field.label ? 'Edit question' : 'New question'} footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button onClick={save}>Save question</Button></>}>
      <div className="space-y-4">
        {err && <Banner tone="bad">{err}</Banner>}
        <Field label="Question" required><Input value={f.label} onChange={e => { setF({ ...f, label: e.target.value }); setErr(''); }} /></Field>
        <Field label="Question in Amharic (optional)"><Input value={f.labelAm ?? ''} onChange={e => setF({ ...f, labelAm: e.target.value })} lang="am" /></Field>
        <div className="grid gap-4 sm:grid-cols-2"><Field label="Answer type"><Select value={f.type} onChange={e => setF({ ...f, type: e.target.value as FieldType })}>{TYPES.map(x => <option key={x.v} value={x.v}>{x.l}</option>)}</Select></Field><div className="pt-6"><Toggle checked={f.required} onChange={v => setF({ ...f, required: v })} label="Required" /></div></div>
        {hasOpts && <Field label="Options" help="One per line."><Textarea value={(f.options ?? []).join('\n')} onChange={e => setF({ ...f, options: e.target.value.split('\n') })} /></Field>}
        <Field label="Help text (optional)"><Input value={f.help ?? ''} onChange={e => setF({ ...f, help: e.target.value })} /></Field>
        {others.length > 0 && <div className="rounded-lg bg-surface-low p-3"><Toggle checked={!!f.showIf} onChange={v => setF({ ...f, showIf: v ? { fieldId: others[0].id, equals: others[0].type === 'yesno' ? 'Yes' : others[0].options?.[0] ?? '' } : undefined })} label="Show only if…" sub="Ask this only when an earlier answer matches." />
          {f.showIf && <div className="mt-2 grid gap-2 sm:grid-cols-2"><Select aria-label="Question" value={f.showIf.fieldId} onChange={e => { const o = others.find(x => x.id === e.target.value)!; setF({ ...f, showIf: { fieldId: o.id, equals: o.type === 'yesno' ? 'Yes' : o.options?.[0] ?? '' } }); }}>{others.map(o => <option key={o.id} value={o.id}>{o.label}</option>)}</Select><Select aria-label="Answer" value={f.showIf.equals} onChange={e => setF({ ...f, showIf: { ...f.showIf!, equals: e.target.value } })}>{(cond?.type === 'yesno' ? ['Yes', 'No'] : cond?.options ?? []).map(o => <option key={o}>{o}</option>)}</Select></div>}</div>}
      </div>
    </Modal>
  );
}

function ScheduleTab({ t, set }: TabP) {
  const { data } = useApp(); const [edit, setEdit] = useState<Session | null>(null);
  const trainers = data.trainers;
  const sorted = [...t.sessions].sort((a, b) => a.date.localeCompare(b.date) || a.start.localeCompare(b.start)).map((s, i) => ({ ...s, no: i + 1 }));
  const save = (s: Session) => { const list = t.sessions.some(x => x.id === s.id) ? t.sessions.map(x => x.id === s.id ? s : x) : [...t.sessions, s]; set({ sessions: list.sort((a, b) => a.date.localeCompare(b.date)).map((x, i) => ({ ...x, no: i + 1 })) }); setEdit(null); };
  return (
    <div className="space-y-4">
      <Card>
        <h2 className="text-base font-bold">Session schedule</h2>
        <p className="mb-3 mt-1 text-ink-variant">{t.startDate ? `${fdate(t.startDate)} – ${fdate(t.endDate)}` : 'Dates not set'} · East Africa Time (UTC+3)</p>
        {sorted.length === 0 ? <Empty title="No sessions yet" sub="Add sessions so trainees and trainers see the plan, and attendance can be taken." /> : (
          <div className="rounded-lg border border-outline-variant">
            <div className="hidden grid-cols-[2fr_1fr_1fr_1.4fr_4rem] gap-3 border-b border-outline-variant px-3 py-2.5 md:grid">{['Session', 'Date', 'Time', 'Trainer'].map(h => <p key={h} className="eyebrow">{h}</p>)}</div>
            <ul>{sorted.map(x => <li key={x.id} className="grid grid-cols-[1fr_auto] items-center gap-x-3 gap-y-1 border-b border-outline-variant px-3 py-3 last:border-0 md:grid-cols-[2fr_1fr_1fr_1.4fr_4rem]">
              <p className="truncate font-bold">{x.topic || 'Untitled session'}</p>
              <p className="num col-start-1 text-ink-variant md:col-start-auto">{fdate(x.date)}</p>
              <p className="num col-start-1 text-ink-variant md:col-start-auto">{x.start}–{x.end}</p>
              <p className="col-start-1 truncate text-ink-variant md:col-start-auto">{trainers.find(y => y.id === x.trainerId)?.name ?? 'No trainer'}</p>
              <div className="col-start-2 row-start-1 flex w-16 justify-end md:col-start-auto md:row-start-auto"><button aria-label="Edit session" onClick={() => setEdit(x)} className="size-8 rounded-md hover:bg-surface-low inline-flex items-center justify-center"><Pencil className="size-3.5" /></button><button aria-label="Delete session" onClick={() => set({ sessions: t.sessions.filter(y => y.id !== x.id).map((y, i) => ({ ...y, no: i + 1 })) })} className="size-8 rounded-md text-error hover:bg-surface-low inline-flex items-center justify-center"><Trash2 className="size-3.5" /></button></div>
            </li>)}</ul>
          </div>)}
        <Button size="lg" className="mt-3" onClick={() => setEdit({ id: uid('s'), no: t.sessions.length + 1, date: t.startDate, start: '09:00', end: '12:30', topic: '', venue: t.venue, trainerId: t.trainerIds[0] ?? '' })}>+ Add session</Button>
      </Card>
      <Card className="space-y-3"><h3 className="text-base font-bold">Trainers on this training</h3>
        <div className="flex flex-wrap gap-2">{trainers.map(tr => { const on = t.trainerIds.includes(tr.id); return <button key={tr.id} aria-pressed={on} onClick={() => set({ trainerIds: on ? t.trainerIds.filter(x => x !== tr.id) : [...t.trainerIds, tr.id] })} className={cn('h-9 rounded-lg border px-3 text-sm font-bold', on ? 'border-primary bg-primary text-on-primary' : 'border-outline-variant text-ink-variant')}>{tr.name}</button>; })}</div></Card>
      {edit && <SessionModal s={edit} trainerIds={t.trainerIds.length ? t.trainerIds : trainers.map(x => x.id)} onClose={() => setEdit(null)} onSave={save} />}
    </div>
  );
}
function SessionModal({ s, trainerIds, onClose, onSave }: { s: Session; trainerIds: string[]; onClose: () => void; onSave: (s: Session) => void }) {
  const { data } = useApp(); const [f, setF] = useState(s); const [err, setErr] = useState('');
  return (
    <Modal open onClose={onClose} title="Session" footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button onClick={() => { if (!f.topic.trim() || !f.date) return setErr('Add a topic and a date.'); if (f.end <= f.start) return setErr('End time must be after the start time.'); onSave(f); }}>Save session</Button></>}>
      <div className="space-y-4">{err && <Banner tone="bad">{err}</Banner>}
        <Field label="Topic" required><Input value={f.topic} onChange={e => { setF({ ...f, topic: e.target.value }); setErr(''); }} /></Field>
        <div className="grid gap-4 sm:grid-cols-3"><Field label="Date" required><Input type="date" value={f.date} onChange={e => setF({ ...f, date: e.target.value })} /></Field><Field label="Start"><Input type="time" value={f.start} onChange={e => setF({ ...f, start: e.target.value })} /></Field><Field label="End"><Input type="time" value={f.end} onChange={e => setF({ ...f, end: e.target.value })} /></Field></div>
        <Field label="Venue"><Input value={f.venue} onChange={e => setF({ ...f, venue: e.target.value })} /></Field>
        <Field label="Trainer"><Select value={f.trainerId} onChange={e => setF({ ...f, trainerId: e.target.value })}><option value="">To be confirmed</option>{data.trainers.filter(x => trainerIds.includes(x.id)).map(x => <option key={x.id} value={x.id}>{x.name}</option>)}</Select></Field></div>
    </Modal>
  );
}

function MaterialsTab({ t, set }: TabP) {
  const [add, setAdd] = useState(false); const [m, setM] = useState<Material>({ id: '', title: '', kind: 'link', downloads: 0, visible: true }); const input = useRef<HTMLInputElement>(null); const { toast } = useApp();
  const addFiles = (list: FileList | null) => {
    const files = Array.from(list ?? []); const ok = files.filter(x => x.size <= 20 * 1024 * 1024 && /\.(pdf|docx?|pptx?|xlsx|zip)$/i.test(x.name));
    if (ok.length < files.length) toast('Some files were skipped: wrong type or over 20 MB', 'err');
    if (ok.length) set({ materials: [...t.materials, ...ok.map(x => ({ id: uid('m'), title: x.name, kind: 'file' as const, size: x.size < 1048576 ? `${Math.max(1, Math.round(x.size / 1024))} KB` : `${(x.size / 1048576).toFixed(1)} MB`, downloads: 0, visible: true }))] });
  };
  return (
    <div>
      <Card>
        <h2 className="text-base font-bold">Course materials</h2>
        <p className="mb-3 mt-1 text-ink-variant">Only trainees with an approved seat can access materials that are switched on.</p>
        {t.materials.length > 0 && <div className="mb-3 rounded-lg border border-outline-variant">
          <div className="hidden grid-cols-[2fr_1.2fr_1.4fr_2rem] gap-3 border-b border-outline-variant px-3 py-2.5 md:grid">{['File', 'Type', 'Access'].map(h => <p key={h} className="eyebrow">{h}</p>)}</div>
          <ul>{t.materials.map(x => <li key={x.id} className="grid grid-cols-[1fr_auto] items-center gap-x-3 gap-y-2 border-b border-outline-variant px-3 py-3 last:border-0 md:grid-cols-[2fr_1.2fr_1.4fr_2rem]">
            <p className="min-w-0 truncate font-bold">{x.title}</p>
            <p className="num col-start-1 text-ink-variant md:col-start-auto">{x.kind === 'link' ? 'Link' : 'File'}{x.size ? ` · ${x.size}` : ''} · {x.sessionNo ? `Session ${x.sessionNo}` : 'Whole training'}</p>
            <div className="col-start-1 md:col-start-auto"><Toggle checked={x.visible} onChange={v => set({ materials: t.materials.map(y => y.id === x.id ? { ...y, visible: v } : y) })} label={x.visible ? 'Approved trainees' : 'Hidden'} /></div>
            <button aria-label={`Delete ${x.title}`} onClick={() => set({ materials: t.materials.filter(y => y.id !== x.id) })} className="col-start-2 row-start-1 size-8 rounded-md text-error hover:bg-surface-low inline-flex items-center justify-center md:col-start-auto md:row-start-auto"><Trash2 className="size-3.5" /></button>
          </li>)}</ul>
        </div>}
        <div className="rounded-lg border border-dashed border-outline-variant p-4" onDragOver={e => e.preventDefault()} onDrop={e => { e.preventDefault(); addFiles(e.dataTransfer.files); }}>
          <p className="text-sm font-bold">Drop files here or choose files</p>
          <p className="mt-2 text-[13px] text-ink-variant">PDF, DOCX, PPTX, XLSX or ZIP · Up to 20 MB each</p>
          <input ref={input} type="file" multiple accept=".pdf,.doc,.docx,.ppt,.pptx,.xlsx,.zip" className="sr-only" tabIndex={-1} onChange={e => { addFiles(e.target.files); e.target.value = ''; }} />
          <div className="mt-3 flex flex-wrap gap-2"><Button size="sm" variant="secondary" onClick={() => input.current?.click()}>Choose files</Button><Button size="sm" variant="ghost" onClick={() => { setM({ id: uid('m'), title: '', kind: 'link', downloads: 0, visible: true }); setAdd(true); }}>Add a link</Button></div>
        </div>
      </Card>
      <Modal open={add} onClose={() => setAdd(false)} title="Add a link" footer={<><Button variant="secondary" onClick={() => setAdd(false)}>Cancel</Button><Button disabled={!m.title.trim() || !/^https?:\/\/\S+\.\S+/.test(m.url ?? '')} onClick={() => { set({ materials: [...t.materials, m] }); setAdd(false); }}>Add</Button></>}>
        <div className="space-y-4"><Field label="Title" required><Input value={m.title} onChange={e => setM({ ...m, title: e.target.value })} /></Field>
          <Field label="Link" required><Input type="url" placeholder="https://" value={m.url ?? ''} onChange={e => setM({ ...m, url: e.target.value })} /></Field>
          <Field label="Belongs to"><Select value={m.sessionNo ?? ''} onChange={e => setM({ ...m, sessionNo: e.target.value ? Number(e.target.value) : undefined })}><option value="">Whole training</option>{t.sessions.map(s => <option key={s.id} value={s.no}>Session {s.no}: {s.topic}</option>)}</Select></Field></div>
      </Modal>
    </div>
  );
}

function CompletionTab({ t, set }: TabP) {
  const c = t.completion; const up = (p: Partial<typeof c>) => set({ completion: { ...c, ...p } });
  const pct = (v: string) => Math.min(100, Number(v.replace(/\D/g, '')));
  return (
    <div className="space-y-4">
      <Card className="space-y-4">
        <div><h2 className="text-base font-bold">Eligibility rules</h2><p className="mt-1 text-ink-variant">A trainee is eligible when all conditions are met. You can still issue manually.</p></div>
        <Field label="Minimum attendance (%)"><Input className="num" inputMode="numeric" value={c.minAttendance} onChange={e => up({ minAttendance: pct(e.target.value) })} aria-label="Minimum attendance" /></Field>
        <Field label="Minimum grade (%)"><Input className="num" inputMode="numeric" value={c.passMark} onChange={e => up({ passMark: pct(e.target.value) })} aria-label="Minimum grade" /></Field>
        <Field label="Certificate template"><Input value="DBH standard" disabled /></Field>
        <Field label="Verification"><Input value="Enabled · unique code and QR" disabled /></Field>
        <Toggle checked={c.requireSurvey} onChange={v => up({ requireSurvey: v })} label="Require the feedback survey" sub="Trainees must submit the survey before they can be certified." />
      </Card>
    </div>
  );
}

function SurveyTab({ t, set }: TabP) {
  const list = t.surveyQuestions ?? [];
  return (
    <Card className="space-y-4">
      <div><h2 className="text-base font-bold">Feedback survey</h2><p className="mt-1 text-ink-variant">A short survey for approved trainees. Results appear on the Feedback page.</p></div>
      <Toggle checked={t.surveyOpen} onChange={v => set({ surveyOpen: v })} label="Survey is open" sub="Trainees see “Give feedback” on their registration." />
      <div><p className="eyebrow mb-1.5">Always asked</p><p className="text-ink-variant">Overall rating, content, trainer, venue, materials, would you recommend it, and an open comment.</p></div>
      <div className="space-y-2"><p className="eyebrow">Your extra questions</p>
        {list.map((q, i) => <div key={i} className="flex gap-2"><Input aria-label={`Extra question ${i + 1}`} value={q} onChange={e => set({ surveyQuestions: list.map((x, j) => j === i ? e.target.value : x) })} /><Button variant="ghost" aria-label={`Remove question ${i + 1}`} icon={<Trash2 className="size-4" />} onClick={() => set({ surveyQuestions: list.filter((_, j) => j !== i) })}>Remove</Button></div>)}
        <Button size="sm" variant="secondary" onClick={() => set({ surveyQuestions: [...list, ''] })}>+ Add question</Button></div>
    </Card>
  );
}

function RemindersTab({ t, set }: TabP) {
  const r = t.reminders; const up = (p: Partial<typeof r>) => set({ reminders: { ...r, ...p } });
  return (
    <div>
      <Card>
        <h2 className="text-base font-bold">Reminder schedule</h2><p className="mb-3 mt-1 text-ink-variant">Sent to approved trainees who have not opted out, based on the session dates.</p>
        <div className="rounded-lg border border-outline-variant">
          <div className="hidden grid-cols-[2fr_1.4fr_1fr_1fr] gap-3 border-b border-outline-variant px-3 py-2.5 md:grid">{['Message', 'Send at', 'Channel', 'Status'].map(h => <p key={h} className="eyebrow">{h}</p>)}</div>
          <ul>{([['d3', 'Getting ready', '3 days before the first session'], ['d1', 'Venue and check-in', '1 day before each session'], ['morning', 'Today’s session', 'Morning of each session']] as const).map(([k, title, when]) => <li key={k} className="grid grid-cols-[1fr_auto] items-center gap-x-3 gap-y-1 border-b border-outline-variant px-3 py-3 last:border-0 md:grid-cols-[2fr_1.4fr_1fr_1fr]">
            <p className="font-bold">{title}</p><p className="col-start-1 text-ink-variant md:col-start-auto">{when}</p><p className="col-start-1 text-ink-variant md:col-start-auto">SMS and email</p>
            <div className="col-start-2 row-start-1 md:col-start-auto md:row-start-auto"><Toggle checked={r[k]} onChange={v => up({ [k]: v })} label={r[k] ? 'On' : 'Off'} /></div>
          </li>)}</ul>
        </div>
      </Card>
      <LinkButton href="/admin/messages" variant="secondary" size="lg" className="mt-4">Open outbox</LinkButton>
    </div>
  );
}

function ShareTab({ t, set }: TabP) {
  const origin = useOrigin(); const { toast } = useApp();
  const total = Object.values(t.sources).reduce((a, b) => a + b, 0);
  const link = (src: string) => `${origin}/t/${t.slug}?src=${src}`;
  const text = encodeURIComponent(`${t.title} — register with DBH. Starts ${fdate(t.startDate)}.`);
  const channels = [
    { label: 'Telegram', href: `https://t.me/share/url?url=${encodeURIComponent(link('telegram'))}&text=${text}` },
    { label: 'WhatsApp', href: `https://wa.me/?text=${text}%20${encodeURIComponent(link('whatsapp'))}` },
    { label: 'Facebook', href: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(link('facebook'))}` },
  ];
  return (
    <div className="space-y-4">
      <Card>
        <h2 className="text-base font-bold">Share this training</h2><p className="mt-1 text-ink-variant">Anyone with this link sees the public page.</p>
        <p className="eyebrow mb-1.5 mt-3">Public link</p>
        <div className="flex items-center gap-2"><Input className="num" readOnly aria-label="Public link" value={link('website')} /><CopyButton text={link('website')} /></div>
        <div className="mt-3 flex flex-wrap gap-2">{channels.map(c => <a key={c.label} href={c.href} target="_blank" rel="noreferrer" className="inline-flex h-9 items-center rounded-lg border border-outline-variant px-3 text-sm font-bold hover:border-ink">{c.label}</a>)}</div>
        <div className="mt-3 flex flex-wrap items-center gap-4 rounded-lg border border-outline-variant p-4">
          <QR value={link('qr')} size={104} />
          <div><h3 className="text-sm font-bold">QR download</h3><p className="mt-1 text-ink-variant">Print the code on an invitation or poster.</p><Button size="sm" variant="secondary" className="mt-3" onClick={() => toast('QR code saved (demo)', 'info')}>Download QR</Button></div>
        </div>
      </Card>
      <Card className="space-y-3"><h2 className="text-base font-bold">Page views by source</h2>{total === 0 ? <p className="text-ink-variant">No visits yet.</p> : Object.entries(t.sources).sort((a, b) => b[1] - a[1]).map(([k, v]) => <div key={k}><div className="mb-1 flex justify-between text-sm"><span className="font-bold">{k}</span><span className="num text-ink-variant">{v} · {Math.round(v / total * 100)}%</span></div><div className="h-1.5 rounded-full bg-surface-high"><div className="h-full rounded-full bg-primary" style={{ width: `${v / total * 100}%` }} /></div></div>)}</Card>
      <Card className="space-y-3"><h2 className="text-base font-bold">Who can see it</h2><Segmented value={t.visibility === 'draft' ? 'public' : t.visibility} onChange={v => set({ visibility: v })} options={[{ value: 'public', label: 'Public' }, { value: 'link', label: 'Link only' }]} className="w-full sm:w-72" /><p className="text-ink-variant">Fee {etb(t.fee)} · registrations close on the deadline.</p></Card>
      <LinkButton href={`/t/${t.slug}`} size="lg">Public site</LinkButton>
    </div>
  );
}
