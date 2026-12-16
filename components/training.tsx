'use client';
import { Tx } from '@/components/tx';
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Calendar, Clock, Globe, MapPin, Send, Share2, Users, Banknote, MessageSquare, Link2, Download } from 'lucide-react';
import { useApp } from '@/lib/providers';
import type { Training, Trainer } from '@/lib/types';
import { seatsLeft } from '@/lib/logic';
import { etb, fdate } from '@/lib/format';
import { Cover } from './art';
import { Badge, StatusBadge, Button, Card, CopyButton, cn } from './ui';


export function TrainingCard({ t, href }: { t: Training; href: string; compact?: boolean }) {
  const { data, me } = useApp();
  const mine = data.registrations.find(r => r.trainingId === t.id && r.userId === me?.id && ['pending', 'approved', 'correction'].includes(r.status));
  const cat = data.categories.find(c => c.id === t.categoryId)?.name;
  const left = seatsLeft(data, t);
  const state = t.status === 'completed' ? 'completed' : left === 0 ? 'full' : new Date(t.deadline) < new Date('2026-12-16') ? 'closed' : 'open';
  return (
    <Link href={href} className="reveal lift group flex flex-col overflow-hidden rounded-xl border border-outline-variant bg-surface shadow-card">
      <div className="relative">
        <Cover t={t} className="h-36 w-full" />
        <span className="absolute left-3 top-3">{mine ? <StatusBadge status={mine.status} /> : <Badge tone={state === 'open' ? 'ok' : state === 'completed' ? 'info' : 'warn'}>{state}</Badge>}</span>
        <span className="num absolute bottom-3 right-3 rounded-full bg-white px-3 py-1 text-[11px] font-extrabold text-[#16294d]">{etb(t.fee)}</span>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <p className="truncate text-[11px] font-bold text-primary">{cat}</p>
        <h3 className="mt-2 text-base leading-6 font-bold">{t.title}</h3>
        <p className="mt-2 line-clamp-2 text-ink-variant">{t.description}</p>
        <ul className="mt-3 space-y-1.5 text-[11px] font-bold text-ink-variant">
          <li className="flex items-center gap-2"><Calendar aria-hidden className="size-3.5 text-primary" />{fdate(t.startDate)}</li>
          <li className="flex items-center gap-2"><MapPin aria-hidden className="size-3.5 text-primary" />{t.mode}{state === 'open' && left <= 5 ? ` · ${left} seats left` : ''}{t.visibility === 'link' ? ' · Invite only' : ''}</li>
        </ul>
        <span className="mt-auto flex items-center gap-1.5 pt-4 text-xs font-bold text-primary"><Tx>{"View training"}</Tx><ArrowRight aria-hidden className="size-4 transition-transform group-hover:translate-x-1.5" /></span>
      </div>
    </Link>
  );
}

export function useOrigin() { const [o, setO] = useState(''); useEffect(() => setO(window.location.origin), []); return o; }

/** Deterministic pseudo QR for the prototype (real QR comes with the backend) */
export function QR({ value, size = 160 }: { value: string; size?: number }) {
  const cells = useMemo(() => {
    const n = 25; let h = 2166136261; for (const c of value) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0; }
    const rnd = () => { h ^= h << 13; h >>>= 0; h ^= h >>> 17; h ^= h << 5; h >>>= 0; return h / 4294967296; };
    const g: boolean[][] = Array.from({ length: n }, () => Array.from({ length: n }, () => rnd() > 0.52));
    const finder = (ox: number, oy: number) => { for (let y = -1; y <= 7; y++) for (let x = -1; x <= 7; x++) { const X = ox + x, Y = oy + y; if (X < 0 || Y < 0 || X >= n || Y >= n) continue; const edge = x === 0 || x === 6 || y === 0 || y === 6, core = x >= 2 && x <= 4 && y >= 2 && y <= 4; g[Y][X] = x >= 0 && x <= 6 && y >= 0 && y <= 6 && (edge || core); } };
    finder(0, 0); finder(n - 7, 0); finder(0, n - 7); return g;
  }, [value]);
  return <svg role="img" aria-label="QR code" width={size} height={size} viewBox="0 0 25 25" shapeRendering="crispEdges" className="rounded-lg bg-white p-2 border border-outline-variant"><rect width="25" height="25" fill="#fff" />{cells.map((row, y) => row.map((on, x) => on ? <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill="#0b1c30" /> : null))}</svg>;
}

export function ShareTools({ t }: { t: Training }) {
  const origin = useOrigin(); const { toast } = useApp();
  const [src, setSrc] = useState('telegram');
  const url = `${origin}/t/${t.slug}?src=${src}`;
  const text = encodeURIComponent(`${t.title} — register with DBH. Starts ${fdate(t.startDate)}.`);
  const enc = encodeURIComponent(url);
  const channels = [
    { id: 'telegram', label: 'Telegram', href: `https://t.me/share/url?url=${enc}&text=${text}`, icon: Send },
    { id: 'whatsapp', label: 'WhatsApp', href: `https://wa.me/?text=${text}%20${enc}`, icon: MessageSquare },
    { id: 'facebook', label: 'Facebook', href: `https://www.facebook.com/sharer/sharer.php?u=${enc}`, icon: Globe },
  ];
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2" role="group" aria-label="Share channel">
        {channels.concat([{ id: 'website', label: 'Website', href: '', icon: Link2 }]).map(c => <button key={c.id} onClick={() => setSrc(c.id)} aria-pressed={src === c.id} className={cn('h-9 rounded-full border px-3.5 text-[13px] font-semibold', src === c.id ? 'bg-primary text-on-primary border-primary' : 'border-outline-variant text-ink-variant hover:bg-surface-low')}>{c.label}</button>)}
      </div>
      <div className="flex items-center gap-2 rounded-lg border border-outline-variant bg-surface-low px-3 py-2"><Link2 className="size-4 shrink-0 text-outline" /><span className="num min-w-0 flex-1 truncate text-[13px]">{url || '…'}</span><CopyButton text={url} /></div>
      <div className="grid grid-cols-3 gap-2">
        {channels.map(c => <a key={c.id} href={c.href} target="_blank" rel="noreferrer" className="flex h-16 flex-col items-center justify-center gap-1 rounded-lg border border-outline-variant text-[13px] font-semibold text-primary hover:bg-surface-low"><c.icon className="size-5" />{c.label}</a>)}
      </div>
      <div className="flex items-center gap-4 rounded-lg bg-surface-low p-3">
        <QR value={url} size={104} />
        <div className="text-[13px] text-ink-variant"><p className="font-bold text-ink"><Tx>{"QR code for posters"}</Tx></p><p className="mt-0.5">Scanning opens this training with the {src} source recorded, so you can see which channel brings registrations.</p><Button size="sm" variant="secondary" className="mt-2" icon={<Download className="size-4" />} onClick={() => toast('QR code saved (demo)', 'info')}>Download PNG</Button></div>
      </div>
    </div>
  );
}

export function Facts({ t, className }: { t: Training; className?: string }) {
  const { data } = useApp(); const left = seatsLeft(data, t);
  const rows = [
    [Calendar, 'Dates', `${fdate(t.startDate)} – ${fdate(t.endDate)}`], [Clock, 'Register by', fdate(t.deadline)], [MapPin, 'Venue', t.venue], [Globe, 'Language', `${t.language} · ${t.mode}`],
    [Users, 'Seats', t.status === 'completed' ? 'Training completed' : left === 0 ? 'Full' : `${left} of ${t.capacity} left`], [Banknote, 'Fee', etb(t.fee)],
  ] as const;
  return <dl className={cn('grid gap-3 sm:grid-cols-2', className)}>{rows.map(([I, k, v]) => <div key={k} className="flex gap-3"><span className="size-9 shrink-0 rounded-lg bg-surface-mid text-primary inline-flex items-center justify-center"><I className="size-4.5" /></span><div className="min-w-0"><dt className="text-xs text-ink-variant">{k}</dt><dd className="font-semibold text-ink">{v}</dd></div></div>)}</dl>;
}

export function ScheduleList({ t, trainers }: { t: Training; trainers: Trainer[] }) {
  if (!t.sessions.length) return <p className="text-ink-variant"><Tx>{"The schedule will be shared soon."}</Tx></p>;
  return (
    <ol className="divide-y divide-outline-variant/70 rounded-xl border border-outline-variant bg-surface">
      {t.sessions.map(s => (
        <li key={s.id} className="flex gap-3 p-3.5">
          <div className="flex size-12 shrink-0 flex-col items-center justify-center rounded-lg bg-surface-mid text-primary"><span className="num text-[10px] uppercase font-bold">{new Date(s.date + 'T12:00').toLocaleString('en', { month: 'short' })}</span><span className="num text-lg font-bold leading-5">{new Date(s.date + 'T12:00').getDate()}</span></div>
          <div className="min-w-0"><p className="font-semibold text-ink">Session {s.no}: {s.topic}</p><p className="text-[13px] text-ink-variant num">{s.start}–{s.end} · <span className="font-body">{trainers.find(x => x.id === s.trainerId)?.name ?? 'Trainer to be confirmed'}</span></p></div>
        </li>
      ))}
    </ol>
  );
}

export function TrainerList({ trainers }: { trainers: Trainer[] }) {
  return <div className="grid gap-3 grid-cols-[repeat(auto-fill,minmax(260px,1fr))]">{trainers.map(tr => <Card key={tr.id} className="flex gap-3"><span className="size-12 shrink-0 rounded-full bg-primary-container text-on-primary-container inline-flex items-center justify-center font-bold font-headline">{tr.name.replace(/^(Dr\.|Ato|W\/ro)\s/, '').split(' ').map(w => w[0]).slice(0, 2).join('')}</span><div className="min-w-0"><p className="font-bold">{tr.name}</p><p className="text-[13px] text-secondary font-semibold">{tr.title}</p><p className="mt-1 text-[13px] text-ink-variant line-clamp-3">{tr.bio}</p></div></Card>)}</div>;
}

export function ShareButton({ t, size = 'md' }: { t: Training; size?: 'sm' | 'md' }) {
  const origin = useOrigin(); const { toast } = useApp();
  return <Button size={size} variant="secondary" icon={<Share2 className="size-4" />} onClick={async () => {
    const url = `${origin}/t/${t.slug}?src=share`;
    try { if (navigator.share) { await navigator.share({ title: t.title, url }); return; } await navigator.clipboard.writeText(url); toast('Link copied'); } catch { /* cancelled */ }
  }}>Share</Button>;
}

