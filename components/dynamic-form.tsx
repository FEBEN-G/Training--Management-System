'use client';
import { useRef, useState } from 'react';
import { Upload, FileText, X } from 'lucide-react';
import type { FormField } from '@/lib/types';
import { useApp } from '@/lib/providers';
import { Field, Input, Select, Textarea, cn } from './ui';

export const isVisible = (f: FormField, ans: Record<string, string>) => !f.hidden && (!f.showIf || (ans[f.showIf.fieldId] ?? '') === f.showIf.equals);

export function validateForm(fields: FormField[], ans: Record<string, string>) {
  const e: Record<string, string> = {};
  fields.filter(f => isVisible(f, ans)).forEach(f => {
    const v = (ans[f.id] ?? '').trim();
    if (f.required && !v) e[f.id] = f.type === 'file' ? 'Please upload a file.' : 'This field is required.';
    else if (f.type === 'number' && v && isNaN(Number(v))) e[f.id] = 'Enter a number.';
  });
  return e;
}

export function DynamicForm({ fields, answers, onChange, errors = {}, readOnly, idPrefix = '' }: { idPrefix?: string; fields: FormField[]; answers: Record<string, string>; onChange: (a: Record<string, string>) => void; errors?: Record<string, string>; readOnly?: boolean }) {
  const { lang } = useApp();
  const set = (id: string, v: string) => onChange({ ...answers, [id]: v });
  return (
    <div className="space-y-4">
      {fields.filter(f => isVisible(f, answers)).map(f => {
        const label = lang === 'am' && f.labelAm ? f.labelAm : f.label; const err = errors[f.id]; const v = answers[f.id] ?? ''; const id = `ff-${idPrefix}${f.id}`;
        return (
          <Field key={f.id} label={label} required={f.required} help={f.help} error={err} htmlFor={id}>
            {f.type === 'text' && <Input id={id} value={v} disabled={readOnly} error={!!err} onChange={e => set(f.id, e.target.value)} />}
            {f.type === 'number' && <Input id={id} inputMode="numeric" value={v} disabled={readOnly} error={!!err} onChange={e => set(f.id, e.target.value)} />}
            {f.type === 'date' && <Input id={id} type="date" value={v} disabled={readOnly} error={!!err} onChange={e => set(f.id, e.target.value)} />}
            {f.type === 'textarea' && <Textarea id={id} value={v} disabled={readOnly} error={!!err} onChange={e => set(f.id, e.target.value)} />}
            {f.type === 'select' && <Select id={id} value={v} disabled={readOnly} error={!!err} onChange={e => set(f.id, e.target.value)}><option value="">Select…</option>{f.options?.map(o => <option key={o}>{o}</option>)}</Select>}
            {f.type === 'multiselect' && <div className="flex flex-wrap gap-2">{f.options?.map(o => { const sel = v.split('|').filter(Boolean); const on = sel.includes(o); return <button type="button" key={o} disabled={readOnly} aria-pressed={on} onClick={() => set(f.id, (on ? sel.filter(x => x !== o) : [...sel, o]).join('|'))} className={cn('h-10 rounded-full border px-3.5 text-sm font-semibold', on ? 'border-primary bg-primary text-on-primary' : 'border-outline-variant text-ink-variant')}>{o}</button>; })}</div>}
            {(f.type === 'yesno' || f.type === 'checkbox') && <div className="grid grid-cols-2 gap-2">{['Yes', 'No'].map(o => <button type="button" key={o} disabled={readOnly} aria-pressed={v === o} onClick={() => set(f.id, o)} className={cn('h-11 rounded-lg border text-sm font-semibold', v === o ? 'border-primary bg-surface-mid text-primary' : 'border-outline-variant text-ink-variant')}>{o}</button>)}</div>}
            {f.type === 'file' && <FileBox name={v} onPick={n => set(f.id, n)} error={!!err} readOnly={readOnly} />}
          </Field>
        );
      })}
    </div>
  );
}

export function FileBox({ name, onPick, error, readOnly, hint = 'PDF, JPG or PNG, up to 5 MB', accept = '.pdf,.jpg,.jpeg,.png', onError }: { name: string; onPick: (n: string, data?: string) => void; error?: boolean; readOnly?: boolean; hint?: string; accept?: string; onError?: (m: string) => void }) {
  const ref = useRef<HTMLInputElement>(null);
  const [bad, setBad] = useState('');
  const fail = (m: string) => { setBad(m); onError?.(m); };
  const pick = async (file?: File) => {
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { fail('This file is larger than 5 MB.'); return; }
    const head = Array.from(new Uint8Array(await file.slice(0, 4).arrayBuffer())).map(b => b.toString(16).padStart(2, '0')).join('');
    const isPdf = head === '25504446', isImage = head.startsWith('ffd8ff') || head === '89504e47';
    if (!/\.(pdf|jpe?g|png)$/i.test(file.name) || (!isPdf && !isImage)) { fail('Use a PDF, JPG or PNG file.'); return; }
    setBad('');
    onPick(file.name, await keep(file, isImage));
  };
  return (
    <div>
      <input ref={ref} type="file" accept={accept} className="sr-only" onChange={e => pick(e.target.files?.[0])} tabIndex={-1} />
      {name ? (
        <div className="flex items-center gap-3 rounded-lg border border-outline-variant bg-surface-low p-3"><span className="size-10 inline-flex items-center justify-center rounded-lg bg-surface-mid text-primary"><FileText className="size-5" /></span><span className="min-w-0 flex-1 truncate font-semibold">{name}</span>{!readOnly && <button type="button" aria-label="Remove file" onClick={() => onPick('')} className="size-9 rounded-full hover:bg-surface-mid inline-flex items-center justify-center"><X className="size-4" /></button>}</div>
      ) : (
        <button type="button" disabled={readOnly} onClick={() => ref.current?.click()} onDragOver={e => e.preventDefault()} onDrop={e => { e.preventDefault(); pick(e.dataTransfer.files?.[0]); }} className={cn('flex w-full flex-col items-center gap-1.5 rounded-lg border-2 border-dashed px-4 py-6 text-center transition-colors hover:bg-surface-low', error ? 'border-error' : 'border-outline-variant')}>
          <Upload className="size-6 text-primary" /><span className="font-semibold text-primary">Tap to upload</span><span className="text-[15px] text-ink-variant">{hint}</span>
        </button>
      )}
      {bad && !onError && <p className="mt-1.5 text-[15px] text-error" role="alert">{bad}</p>}
    </div>
  );
}

const asDataUrl = (f: Blob) => new Promise<string>(res => { const r = new FileReader(); r.onload = () => res(String(r.result)); r.readAsDataURL(f); });
/** Photos are shrunk before saving, which also suits slow phone connections. Very large PDFs keep only their name in this demo. */
async function keep(file: File, isImage: boolean): Promise<string | undefined> {
  if (!isImage) return file.size < 900_000 ? asDataUrl(file) : undefined;
  const img = new Image(); const url = URL.createObjectURL(file);
  try {
    img.src = url; await img.decode();
    const k = Math.min(1, 1200 / Math.max(img.width, img.height));
    const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
    const g = c.getContext('2d')!; g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height);
    return c.toDataURL('image/jpeg', 0.72);
  } catch { return undefined; } finally { URL.revokeObjectURL(url); }
}
