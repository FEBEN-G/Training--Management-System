'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import { BadgeCheck, BarChart3, Check, CircleAlert, CircleCheck, CircleX, ClipboardList, Clock, Copy, Info, RotateCcw, Search, Star, TrendingUp, TriangleAlert, Users, X, type LucideIcon } from 'lucide-react';
import { EmptyArt } from './art';
import { useTx } from './tx';
import { useApp } from '@/lib/providers';
import { STATUS_TONE } from '@/lib/logic';
import { initials } from '@/lib/format';

export const cn = (...a: (string | false | null | undefined)[]) => a.filter(Boolean).join(' ');

/* ---------- Buttons ---------- */
type BtnProps = { variant?: 'primary' | 'secondary' | 'tonal' | 'ghost' | 'danger' | 'success'; size?: 'sm' | 'md' | 'lg'; full?: boolean; icon?: React.ReactNode; loading?: boolean } & React.ButtonHTMLAttributes<HTMLButtonElement>;
const btnClass = (variant: string, size: string, full?: boolean) => cn(
  'inline-flex items-center justify-center gap-2 rounded-lg border font-bold transition-all duration-150 active:scale-[0.97] select-none disabled:opacity-40 disabled:pointer-events-none whitespace-nowrap',
  size === 'sm' ? 'h-9 px-3 text-sm' : size === 'lg' ? 'h-11 px-5 text-sm' : 'h-10 px-3.5 text-sm',
  full && 'w-full',
  (variant === 'primary' || variant === 'success') && 'border-primary bg-primary text-on-primary shadow-[0_6px_16px_-6px_var(--color-primary)] hover:-translate-y-0.5 hover:brightness-110',
  variant === 'secondary' && 'border-outline-variant bg-surface text-ink hover:border-primary hover:text-primary',
  variant === 'tonal' && 'border-transparent bg-surface-mid text-ink hover:bg-surface-high',
  variant === 'ghost' && 'border-transparent text-ink hover:bg-surface-low',
  variant === 'danger' && 'border-error/40 bg-surface text-error hover:bg-error-container',
);
export function Button({ variant = 'primary', size = 'md', full, icon, loading, children, className, ...p }: BtnProps) {
  const tx = useTx();
  return <button {...p} disabled={p.disabled || loading} className={cn(btnClass(variant, size, full), className)}>{loading ? <span className="size-4 rounded-full border-2 border-current border-t-transparent animate-spin" /> : icon}{tx(children)}</button>;
}
export function LinkButton({ href, variant = 'primary', size = 'md', full, icon, children, className, target }: { href: string; variant?: BtnProps['variant']; size?: BtnProps['size']; full?: boolean; icon?: React.ReactNode; children: React.ReactNode; className?: string; target?: string }) {
  const tx = useTx();
  return <Link href={href} target={target} className={cn(btnClass(variant!, size!, full), className)}>{icon}{tx(children)}</Link>;
}
export function IconButton({ label, children, onClick, className }: { label: string; children: React.ReactNode; onClick?: () => void; className?: string }) {
  return <button aria-label={label} title={label} onClick={onClick} className={cn('size-11 inline-flex items-center justify-center rounded-full text-ink-variant hover:bg-surface-low transition-colors', className)}>{children}</button>;
}

/* ---------- Badges ---------- */
const DOTS = { ok: 'bg-success', warn: 'bg-warning', bad: 'bg-error', info: 'bg-primary', neutral: 'bg-outline' };
const PILL = { ok: 'bg-success-container text-on-success-container', warn: 'bg-warning-container text-on-warning-container', bad: 'bg-error-container text-on-error-container', info: 'bg-info-container text-on-info-container', neutral: 'bg-surface-mid text-ink-variant' };
export function Badge({ tone = 'neutral', children, className }: { tone?: keyof typeof DOTS; children: React.ReactNode; className?: string }) {
  const tx = useTx();
  return <span className={cn('inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[13px] font-bold whitespace-nowrap', PILL[tone], className)}><span className={cn('size-1.5 shrink-0 rounded-full', DOTS[tone])} /><span className="inline-block first-letter:uppercase [&>svg]:mr-1 [&>svg]:inline [&>svg]:align-[-1px]">{tx(children)}</span></span>;
}
const STATUS_TEXT: Record<string, string> = { pending: 'Pending', approved: 'Approved', rejected: 'Rejected', correction: 'Fix required', cancelled: 'Cancelled', open: 'Open', draft: 'Draft', closed: 'Closed', completed: 'Completed', valid: 'Verified', revoked: 'Revoked', sent: 'Sent', delivered: 'Delivered', failed: 'Failed' };
export function StatusBadge({ status }: { status: string }) {
  const { t } = useApp();
  return <Badge tone={STATUS_TONE[status] ?? 'neutral'}>{t('status.' + status, STATUS_TEXT[status] ?? status)}</Badge>;
}

/* ---------- Surfaces ---------- */
export function Card({ children, className, pad = true, as: As = 'div' }: { children: React.ReactNode; className?: string; pad?: boolean; as?: 'div' | 'section' | 'article' }) {
  return <As className={cn('rounded-xl border border-outline-variant bg-surface shadow-card', pad && 'p-4 md:p-6', className)}>{children}</As>;
}
export function SectionTitle({ title, action, sub }: { title: string; sub?: string; action?: React.ReactNode }) {
  return <div className="flex items-end justify-between gap-3 mb-3"><div><h2 className="text-base font-extrabold text-ink leading-6">{title}</h2>{sub && <p className="text-ink-variant mt-0.5">{sub}</p>}</div>{action}</div>;
}
export function PageHeader({ title, sub, actions, back }: { title: string; sub?: string; actions?: React.ReactNode; back?: { href: string; label: string } }) {
  const tx = useTx();
  return (
    <div className="mb-6 border-b border-outline-variant pb-5 md:mb-8 md:pb-6">
      {back && <Link href={back.href} className="mb-3 inline-flex h-8 items-center gap-1.5 rounded-full border border-outline-variant bg-surface px-3 text-sm font-bold text-ink-variant hover:border-primary hover:text-primary">← {tx(back.label)}</Link>}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="min-w-0"><h1 className="text-[22px] leading-9 md:text-[26px] md:leading-10 font-bold text-ink">{tx(title)}</h1>{sub && <p className="mt-1.5 text-ink-variant text-sm md:text-sm">{tx(sub)}</p>}</div>
        {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
      </div>
    </div>
  );
}
export function Banner({ tone = 'info', title, children, action }: { tone?: 'info' | 'warn' | 'bad' | 'ok'; title?: string; children?: React.ReactNode; action?: React.ReactNode }) {
  const tx = useTx();
  const map = { info: ['border-transparent bg-info-container', Info], warn: ['border-transparent bg-warning-container', TriangleAlert], bad: ['border-error/40 bg-error-container', CircleX], ok: ['border-transparent bg-success-container', CircleCheck] } as const;
  const [cls, Icon] = map[tone];
  return <div role={tone === 'bad' ? 'alert' : 'status'} className={cn('flex gap-3 rounded-lg border p-3.5', cls)}><Icon className={cn('size-4 shrink-0 mt-0.5', tone === 'bad' ? 'text-error' : tone === 'warn' ? 'text-warning' : tone === 'ok' ? 'text-success' : 'text-primary')} /><div className="min-w-0 flex-1">{title && <p className="font-bold">{tx(title)}</p>}{children && <div className={cn(title && 'mt-0.5')}>{tx(children)}</div>}{action && <div className="mt-2">{action}</div>}</div></div>;
}
export function Empty({ title, sub, action }: { icon?: React.ReactNode; title: string; sub?: string; action?: React.ReactNode }) {
  const tx = useTx();
  return <div className="flex flex-col items-center text-center py-10 px-6"><EmptyArt /><p className="text-sm font-bold text-ink">{tx(title)}</p>{sub && <p className="text-ink-variant mt-2 max-w-sm">{tx(sub)}</p>}{action && <div className="mt-5">{action}</div>}</div>;
}
export function Skeleton({ className }: { className?: string }) { return <div className={cn('animate-pulse rounded-lg bg-surface-mid', className)} />; }
export function ErrorState({ title = 'Something went wrong', sub = 'We could not load this. Check your connection and try again.', onRetry }: { title?: string; sub?: string; onRetry?: () => void }) {
  return <Empty icon={<CircleAlert className="size-8" />} title={title} sub={sub} action={onRetry && <Button onClick={onRetry} variant="secondary">Try again</Button>} />;
}
export function NotFound({ what = 'page', href = '/', label = 'Go home' }: { what?: string; href?: string; label?: string }) {
  return <div className="py-16"><Empty icon={<Search className="size-8" />} title={`We could not find this ${what}`} sub="The link may be old, or the item was removed." action={<LinkButton href={href}>{label}</LinkButton>} /></div>;
}

/* ---------- Forms ---------- */
export function Field({ label, help, error, required, children, htmlFor }: { label: string; help?: string; error?: string; required?: boolean; children: React.ReactNode; htmlFor?: string }) {
  const tx = useTx();
  return (
    <div className="space-y-1.5">
      <label htmlFor={htmlFor} className="eyebrow block">{tx(label)}{required && <span className="text-error"> *</span>}</label>
      {children}
      {error ? <p className="text-sm text-error flex items-center gap-1" role="alert"><CircleAlert className="size-3.5" />{tx(error)}</p> : help ? <p className="text-sm text-ink-variant">{tx(help)}</p> : null}
    </div>
  );
}
const inputBase = 'w-full rounded-lg border bg-surface px-3.5 text-sm md:text-sm text-ink placeholder:text-outline transition-colors focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/15 disabled:bg-surface-low disabled:text-ink-variant';
export const Input = ({ error, className, ...p }: React.InputHTMLAttributes<HTMLInputElement> & { error?: boolean }) => <input {...p} className={cn(inputBase, 'h-11', error ? 'border-error' : 'border-field', className)} />;
export const Textarea = ({ error, className, ...p }: React.TextareaHTMLAttributes<HTMLTextAreaElement> & { error?: boolean }) => <textarea {...p} className={cn(inputBase, 'py-2.5 min-h-24', error ? 'border-error' : 'border-field', className)} />;
export const Select = ({ error, className, children, ...p }: React.SelectHTMLAttributes<HTMLSelectElement> & { error?: boolean }) => <select {...p} className={cn(inputBase, 'h-11 pr-8', error ? 'border-error' : 'border-field', className)}>{children}</select>;
export function SearchInput({ value, onChange, placeholder = 'Search', className }: { value: string; onChange: (v: string) => void; placeholder?: string; className?: string }) {
  return <div className={cn('relative', className)}><Search className="size-4.5 absolute left-3.5 top-1/2 -translate-y-1/2 text-outline pointer-events-none" /><input type="search" value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} aria-label={placeholder} className={cn(inputBase, 'h-11 pl-10 border-field')} /></div>;
}
export function Toggle({ checked, onChange, label, sub }: { checked: boolean; onChange: (v: boolean) => void; label: string; sub?: string }) {
  const tx = useTx();
  return (
    <button type="button" role="switch" aria-checked={checked} onClick={() => onChange(!checked)} className="flex w-full items-center justify-between gap-4 text-left min-h-11 py-1">
      <span><span className="block font-semibold text-ink">{tx(label)}</span>{sub && <span className="block text-sm text-ink-variant">{tx(sub)}</span>}</span>
      <span className={cn('relative h-7 w-12 shrink-0 rounded-full transition-colors', checked ? 'bg-primary' : 'bg-surface-highest')}><span className={cn('absolute top-0.5 size-6 rounded-full bg-surface border border-outline transition-all', checked ? 'left-[22px]' : 'left-0.5')} /></span>
    </button>
  );
}
export function Checkbox({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: React.ReactNode }) {
  return (
    <label className="flex items-start gap-3 min-h-11 py-1.5 cursor-pointer">
      <input type="checkbox" checked={checked} onChange={e => onChange(e.target.checked)} className="peer sr-only" />
      <span className={cn('mt-0.5 size-5 shrink-0 rounded border flex items-center justify-center peer-focus-visible:outline-2 peer-focus-visible:outline-secondary', checked ? 'bg-primary border-primary text-on-primary' : 'border-outline bg-surface')}>{checked && <Check className="size-3.5" strokeWidth={3} />}</span>
      <span className="text-[14px] text-ink">{label}</span>
    </label>
  );
}
export function Segmented<T extends string>({ value, onChange, options, className }: { value: T; onChange: (v: T) => void; options: { value: T; label: string; icon?: React.ReactNode }[]; className?: string }) {
  return (
    <div role="tablist" className={cn('inline-grid auto-cols-fr grid-flow-col gap-1 rounded-lg border border-field bg-surface p-1', className)}>
      {options.map(o => <button key={o.value} role="tab" aria-selected={value === o.value} onClick={() => onChange(o.value)} className={cn('inline-flex h-9 items-center justify-center gap-1.5 rounded-md px-3 text-sm font-semibold transition-colors', value === o.value ? 'bg-primary text-on-primary' : 'text-ink-variant hover:text-ink')}>{o.icon}{o.label}</button>)}
    </div>
  );
}
export function Tabs({ tabs, value, onChange }: { tabs: { id: string; label: string; badge?: string | number }[]; value: string; onChange: (id: string) => void }) {
  const tx = useTx();
  return (
    <div role="tablist" className="no-scrollbar flex gap-1 overflow-x-auto border-b border-outline-variant">
      {tabs.map(t => <button key={t.id} role="tab" aria-selected={value === t.id} onClick={() => onChange(t.id)} className={cn('-mb-px inline-flex h-11 shrink-0 items-center gap-2 border-b-2 px-3.5 text-sm font-semibold transition-colors', value === t.id ? 'border-primary text-primary' : 'border-transparent text-ink-variant hover:border-field hover:text-ink')}>{tx(t.label)}{t.badge !== undefined && <span className={cn('num rounded-full px-1.5 text-xs', value === t.id ? 'bg-primary-container' : 'bg-surface-mid')}>{t.badge}</span>}</button>)}
    </div>
  );
}
export function Chips<T extends string>({ value, onChange, options }: { value: T; onChange: (v: T) => void; options: { value: T; label: string; count?: number }[] }) {
  const tx = useTx();
  return (
    <div className="flex gap-1.5 overflow-x-auto no-scrollbar -mx-4 px-4 md:mx-0 md:px-0 py-0.5">
      {options.map(o => <button key={o.value} onClick={() => onChange(o.value)} aria-pressed={value === o.value} className={cn('h-9 shrink-0 rounded-full border px-4 text-sm font-bold transition-colors', value === o.value ? 'bg-primary text-on-primary border-primary' : 'bg-surface border-outline-variant text-ink-variant hover:border-primary hover:text-primary')}>{tx(o.label)}{o.count !== undefined && <span className="ml-1.5 opacity-60">{o.count}</span>}</button>)}
    </div>
  );
}

/* ---------- Overlay ---------- */
export function Modal({ open, onClose, title, children, footer, wide, eyebrow }: { eyebrow?: string; open: boolean; onClose: () => void; title: string; children: React.ReactNode; footer?: React.ReactNode; wide?: boolean }) {
  const tx = useTx();
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', k); document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', k); document.body.style.overflow = ''; };
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center anim-fade" role="dialog" aria-modal="true" aria-label={title}>
      <div className="absolute inset-0 bg-[#0f172a]/55 backdrop-blur-sm" onClick={onClose} />
      <div className={cn('anim-sheet relative flex max-h-[92dvh] w-full flex-col rounded-t-2xl md:rounded-2xl border border-outline-variant bg-surface shadow-float', wide ? 'md:max-w-2xl' : 'md:max-w-lg')}>
        <div className="flex items-start justify-between gap-3 px-5 pt-5 md:px-6">
          <div>{eyebrow && <p className="eyebrow mb-1">{eyebrow}</p>}<h2 className="text-base md:text-xl font-bold">{tx(title)}</h2></div>
          <IconButton label="Close" onClick={onClose} className="-mr-2"><X className="size-5" /></IconButton>
        </div>
        <div className="overflow-y-auto px-5 py-4">{children}</div>
        {footer && <div className="border-t border-outline-variant px-5 py-3.5 pb-safe flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">{footer}</div>}
      </div>
    </div>
  );
}
export function Confirm({ open, onClose, onConfirm, title, body, confirmLabel = 'Confirm', danger }: { open: boolean; onClose: () => void; onConfirm: () => void; title: string; body: React.ReactNode; confirmLabel?: string; danger?: boolean }) {
  return <Modal open={open} onClose={onClose} title={title} footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button variant={danger ? 'danger' : 'primary'} onClick={() => { onConfirm(); onClose(); }}>{confirmLabel}</Button></>}><div className="text-ink-variant text-sm">{body}</div></Modal>;
}
export function Toaster() {
  const { toasts, dismissToast } = useApp();
  return (
    <div className="fixed z-[60] inset-x-0 bottom-20 md:bottom-6 flex flex-col items-center gap-2 px-4 pointer-events-none" aria-live="polite">
      {toasts.map(t => (
        <div key={t.id} className="anim-sheet pointer-events-auto flex w-full max-w-md items-center gap-3 rounded-lg border border-outline bg-inverse text-white px-4 py-3">
          {t.kind === 'ok' ? <CircleCheck className="size-5 text-[#4ade80] shrink-0" /> : t.kind === 'err' ? <CircleX className="size-5 text-[#f87171] shrink-0" /> : <Info className="size-5 text-[#8cc3ff] shrink-0" />}
          <p className="flex-1 text-sm">{t.msg}</p>
          <button onClick={() => dismissToast(t.id)} aria-label="Dismiss" className="opacity-70 hover:opacity-100"><X className="size-4" /></button>
        </div>
      ))}
    </div>
  );
}

/* ---------- Data ---------- */
export function Avatar({ name, size = 40, className }: { name: string; size?: number; className?: string }) {
  const tone = 'border border-outline-variant bg-surface-low text-ink';
  return <span style={{ width: size, height: size, fontSize: size * 0.38 }} className={cn('inline-flex shrink-0 items-center justify-center rounded-lg font-bold', tone, className)} aria-hidden>{initials(name)}</span>;
}
/** One bordered box that holds a list page's search and filters. */
export function Toolbar({ children, className }: { children: React.ReactNode; className?: string }) { return <div className={cn('rounded-xl border border-outline-variant bg-surface p-3 shadow-card md:p-4', className)}>{children}</div>; }
const STAT_ICONS: [RegExp, LucideIcon][] = [[/application|response|active cohort/i, ClipboardList], [/pending|review time|wait/i, Clock], [/approv|eligible|issued/i, BadgeCheck], [/seat|enrolled|attendance/i, Users], [/rating|score/i, Star], [/revoked|fix/i, RotateCcw], [/rate/i, TrendingUp]];
export function Stat({ label, value, sub, href }: { label: string; value: React.ReactNode; sub?: string; icon?: React.ReactNode; tone?: 'primary' | 'warn' | 'ok' | 'bad'; href?: string }) {
  const Icon = STAT_ICONS.find(([re]) => re.test(label))?.[1] ?? BarChart3;
  const body = <><div className="flex items-center gap-2.5"><span className="inline-flex size-9 shrink-0 items-center justify-center rounded-lg border border-outline-variant text-primary"><Icon aria-hidden className="size-4.5" /></span><p className="min-w-0 text-sm font-semibold text-ink-variant">{label}</p></div><p className={`num mt-3 whitespace-nowrap font-bold text-ink ${String(value).length > 6 ? 'text-lg leading-9 md:text-xl' : 'text-[24px] leading-9'}`}>{value}</p>{sub && <p className="mt-1 text-[13px] text-ink-variant">{sub}</p>}</>;
  return href ? <Link href={href} className="lift block rounded-xl border border-outline-variant bg-surface p-4 shadow-card">{body}</Link> : <Card>{body}</Card>;
}
export function Progress({ value, tone = 'primary', label }: { value: number; tone?: 'primary' | 'ok' | 'warn' | 'bad'; label?: string }) {
  const c = { primary: 'bg-primary', ok: 'bg-success', warn: 'bg-warning', bad: 'bg-error' }[tone];
  return <div role="progressbar" aria-valuenow={Math.round(value)} aria-valuemin={0} aria-valuemax={100} aria-label={label} className="h-2 w-full overflow-hidden rounded-full bg-surface-high"><div className={cn('grow-x h-full rounded-full transition-all', c)} style={{ width: `${Math.min(100, Math.max(0, value))}%` }} /></div>;
}
export function Money({ v, className }: { v: number; className?: string }) { return <span className={cn('num', className)}>ETB {Math.round(v).toLocaleString('en-US')}</span>; }
export function CopyButton({ text, label = 'Copy', size = 'sm' }: { text: string; label?: string; size?: 'sm' | 'md' }) {
  const { toast } = useApp(); const [done, setDone] = useState(false);
  return <Button size={size} variant="secondary" icon={done ? <Check className="size-4" /> : <Copy className="size-4" />} onClick={() => { navigator.clipboard?.writeText(text).catch(() => {}); setDone(true); toast('Copied to clipboard'); setTimeout(() => setDone(false), 1800); }}>{done ? 'Copied' : label}</Button>;
}
export function KV({ label, children, mono }: { label: string; children: React.ReactNode; mono?: boolean }) {
  const tx = useTx();
  return <div className="flex items-start justify-between gap-4 py-2.5 border-b border-outline-variant/60 last:border-0"><dt className="text-ink-variant shrink-0">{tx(label)}</dt><dd className={cn('text-right font-semibold text-ink break-words min-w-0', mono && 'num')}>{children}</dd></div>;
}

/* ---------- Pagination ---------- */
export function usePaged<T>(items: T[], initialSize = 10) {
  const [page, setPage] = useState(1); const [size, setSizeState] = useState(initialSize);
  const setSize = (n: number) => { setSizeState(n); setPage(1); };
  const pages = Math.max(1, Math.ceil(items.length / size));
  useEffect(() => { if (page > pages) setPage(pages); }, [page, pages]);
  const slice = useMemo(() => items.slice((page - 1) * size, page * size), [items, page, size]);
  return { slice, page, pages, setPage, total: items.length, size, setSize, initialSize };
}
export function Pager({ page, pages, setPage, total, size, setSize, initialSize = size }: { setSize?: (n: number) => void; initialSize?: number; page: number; pages: number; setPage: (n: number) => void; total: number; size: number }) {
  const admin = usePathname().startsWith('/admin');
  if (!total) return null;
  const from = (page - 1) * size + 1, to = Math.min(total, page * size);
  const btn = 'size-10 rounded-lg border text-sm font-bold inline-flex items-center justify-center disabled:opacity-30';
  return (
    <div className="flex items-center justify-between gap-3 py-4">
      <div className="flex flex-wrap items-center gap-3"><p className="eyebrow">Showing {from}–{to} of {total}</p>{admin && setSize && <select aria-label="Rows per page" value={size} onChange={e => setSize(Number(e.target.value))} className="h-8 rounded-lg border border-outline-variant bg-surface px-2 text-[13px] font-bold">{[...new Set([initialSize, 25, 50, 100])].map(n => <option key={n} value={n}>{n} per page</option>)}</select>}</div>
      <div className="flex items-center gap-1.5">
        <button aria-label="Previous page" className={cn(btn, 'border-transparent hover:border-outline-variant')} disabled={page <= 1} onClick={() => setPage(page - 1)}>‹</button>
        {admin ? Array.from({ length: pages }, (_, i) => i + 1).filter(n => Math.abs(n - page) < 3).map(n => <button key={n} aria-current={n === page ? 'page' : undefined} onClick={() => setPage(n)} className={cn(btn, 'num', n === page ? 'border-primary bg-primary text-on-primary' : 'border-outline-variant')}>{n}</button>) : <span className={cn(btn, 'border-ink num')}>{page}</span>}
        <button aria-label="Next page" className={cn(btn, 'border-transparent hover:border-outline-variant')} disabled={page >= pages} onClick={() => setPage(page + 1)}>›</button>
      </div>
    </div>
  );
}
export function Th({ children, className }: { children?: React.ReactNode; className?: string }) { return <th className={cn('border-b border-outline-variant bg-surface-low px-5 py-3 text-left text-[13px] font-semibold text-ink-variant whitespace-nowrap', className)}>{children}</th>; }
export function Td({ children, className }: { children?: React.ReactNode; className?: string }) { return <td className={cn('border-b border-outline-variant px-5 py-3.5 align-middle', className)}>{children}</td>; }
export function Table({ children }: { children: React.ReactNode }) { return <div className="overflow-x-auto rounded-xl border border-outline-variant bg-surface shadow-card"><table className="w-full border-separate border-spacing-0 text-sm [&_tbody_tr:last-child_td]:border-b-0">{children}</table></div>; }

/* Receipt placeholder rendered in-page (no real file in the prototype) */
export function ReceiptView({ name, amount, reference, bank, data }: { name: string; amount: number; reference: string; bank?: string; data?: string }) {
  const openTab = async () => { const b = await (await fetch(data!)).blob(); window.open(URL.createObjectURL(b), '_blank', 'noopener'); };
  if (data) return (
    <div className="space-y-2">
      {data.startsWith('data:application/pdf') ? <iframe src={data} title={`Receipt ${name}`} className="h-[60dvh] w-full rounded-lg border border-outline-variant bg-white" />
        // eslint-disable-next-line @next/next/no-img-element
        : <img src={data} alt={`Receipt ${name}`} className="mx-auto max-h-[60dvh] w-auto max-w-full rounded-lg border border-outline-variant" />}
      <div className="flex items-center justify-between gap-3 text-sm text-ink-variant"><span className="truncate">{name}</span><button onClick={openTab} className="shrink-0 font-bold underline">Open in new tab</button></div>
    </div>
  );
  return (
    <div className="mx-auto w-full max-w-xs rounded-lg border border-outline-variant bg-surface-low p-5 text-[12px] text-ink" aria-label={`Receipt preview ${name}`}>
      <p className="text-center font-bold text-ink">{bank || 'Mobile banking transfer'}</p>
      <p className="text-center text-sm text-ink-variant mb-3">Transaction receipt</p>
      <div className="space-y-1.5 num text-sm">
        <div className="flex justify-between"><span className="text-ink-variant">Status</span><b className="text-success">Successful</b></div>
        <div className="flex justify-between"><span className="text-ink-variant">Amount</span><b>ETB {amount.toLocaleString()}.00</b></div>
        <div className="flex justify-between gap-2"><span className="text-ink-variant">Reference</span><b className="break-all text-right">{reference}</b></div>
        <div className="flex justify-between"><span className="text-ink-variant">Beneficiary</span><b>DBH Training PLC</b></div>
      </div>
      <p className="mt-3 border-t border-dashed border-outline-variant pt-2 text-center text-[13px] text-outline">{name}</p>
    </div>
  );
}
