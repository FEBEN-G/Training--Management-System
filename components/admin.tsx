'use client';
import { useRouter } from 'next/navigation';
import { useApp } from '@/lib/providers';
import { Select, Table, Td, Th, cn } from './ui';

export interface Col<T> { key: string; label: string; render: (r: T) => React.ReactNode; className?: string; hideBelow?: 'lg' }
/** Table on xl+, cards below (2-up on tablet). */
export function ResponsiveTable<T extends { id: string }>({ rows, cols, card, href, empty }: { rows: T[]; cols: Col<T>[]; card: (r: T) => React.ReactNode; href?: (r: T) => string; empty?: React.ReactNode }) {
  const router = useRouter();
  if (!rows.length) return <>{empty}</>;
  return (
    <>
      <div className="hidden xl:block"><Table>
        <thead><tr>{cols.map(c => <Th key={c.key} className={c.className}>{c.label}</Th>)}</tr></thead>
        <tbody className="divide-y divide-outline-variant/60">{rows.map(r => (
          <tr key={r.id} onClick={href ? () => router.push(href(r)) : undefined} className={cn(href && 'cursor-pointer hover:bg-surface-low')}>{cols.map(c => <Td key={c.key} className={c.className}>{c.render(r)}</Td>)}</tr>))}</tbody>
      </Table></div>
      <ul className="grid gap-3 md:grid-cols-2 xl:hidden">{rows.map(r => <li key={r.id}>{href ? <a href={href(r)} onClick={e => { e.preventDefault(); router.push(href(r)); }} className="block h-full rounded-xl border border-outline-variant bg-surface p-4 shadow-card transition-colors hover:border-primary active:bg-surface-low">{card(r)}</a> : <div className="h-full rounded-xl border border-outline-variant bg-surface p-4 shadow-card">{card(r)}</div>}</li>)}</ul>
    </>
  );
}

export function HBars({ items, color = 'bg-primary', suffix = '', scale }: { scale?: number; items: { label: string; value: number }[]; color?: string; suffix?: string }) {
  const max = scale ?? Math.max(1, ...items.map(i => i.value));
  return <ul className="space-y-3">{items.map(i => <li key={i.label}><div className="mb-1 flex justify-between text-sm"><span className="font-semibold">{i.label}</span><span className="num text-ink-variant">{i.value}{suffix}</span></div><div className="h-1.5 overflow-hidden rounded-full bg-surface-high"><div className={cn('grow-x h-full rounded-full', color)} style={{ width: `${(i.value / max) * 100}%` }} /></div></li>)}</ul>;
}

export function Columns({ items, height = 140 }: { items: { label: string; value: number }[]; height?: number }) {
  const max = Math.max(1, ...items.map(i => i.value));
  return (
    <div className="flex items-end gap-2" style={{ height: height + 28 }} role="img" aria-label="Bar chart">
      {items.map(i => <div key={i.label} className="flex flex-1 flex-col items-center justify-end gap-1.5"><span className="num text-sm font-semibold">{i.value}</span><div className="w-full max-w-10 rounded-t-md bg-primary" style={{ height: Math.max(4, (i.value / max) * height) }} /><span className="text-[13px] text-ink-variant">{i.label}</span></div>)}
    </div>
  );
}

export function TrainingSelect({ value, onChange, filter, className }: { value: string; onChange: (id: string) => void; filter?: (t: ReturnType<typeof useApp>['data']['trainings'][number]) => boolean; className?: string }) {
  const { data } = useApp();
  return <Select aria-label="Training" value={value} onChange={e => onChange(e.target.value)} className={className}>{data.trainings.filter(t => t.status !== 'draft' && (!filter || filter(t))).map(t => <option key={t.id} value={t.id}>{t.title}</option>)}</Select>;
}

export function downloadCsv(name: string, rows: (string | number)[][]) {
  const esc = (v: string | number) => { let s = String(v); if (/^[=+\-@]/.test(s)) s = "'" + s; return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
  const blob = new Blob(['﻿' + rows.map(r => r.map(esc).join(',')).join('\n')], { type: 'text/csv;charset=utf-8' });
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
