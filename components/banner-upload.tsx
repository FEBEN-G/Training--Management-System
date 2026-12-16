'use client';
import { useRef, useState } from 'react';
import { ImagePlus, RefreshCw, Trash2 } from 'lucide-react';
import { Button, cn } from './ui';

const MAX_MB = 10;

/** Shrinks the picture to at most 1600px wide so it loads quickly on phones. */
async function shrink(file: File): Promise<string> {
  const img = new Image(); const url = URL.createObjectURL(file);
  try {
    img.src = url; await img.decode();
    const k = Math.min(1, 1600 / img.width, 1600 / img.height);
    const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
    const g = c.getContext('2d')!; g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height);
    return c.toDataURL('image/jpeg', 0.76);
  } finally { URL.revokeObjectURL(url); }
}

/** Drag, drop or choose the banner shown on a training's card and page. */
export function BannerUpload({ value, onChange }: { value?: string; onChange: (v: string | undefined) => void }) {
  const input = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false); const [busy, setBusy] = useState(false); const [error, setError] = useState('');
  const pick = async (file?: File) => {
    if (!file) return;
    setError('');
    if (!/^image\/(jpeg|png|webp)$/.test(file.type)) { setError('Choose a JPG, PNG or WebP picture.'); return; }
    if (file.size > MAX_MB * 1024 * 1024) { setError(`This picture is larger than ${MAX_MB} MB.`); return; }
    setBusy(true);
    try { onChange(await shrink(file)); } catch { setError('This picture could not be opened. Try another one.'); } finally { setBusy(false); }
  };
  const choose = () => input.current?.click();
  const drop = {
    onDragOver: (e: React.DragEvent) => { e.preventDefault(); setOver(true); },
    onDragLeave: () => setOver(false),
    onDrop: (e: React.DragEvent) => { e.preventDefault(); setOver(false); pick(e.dataTransfer.files?.[0]); },
  };
  return (
    <div {...drop}>
      <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" tabIndex={-1} aria-label="Banner picture file" onChange={e => { pick(e.target.files?.[0]); e.target.value = ''; }} />
      {value ? (
        <>
          <div className={cn('overflow-hidden rounded-xl border-2', over ? 'border-primary' : 'border-outline-variant')}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={value} alt="Banner preview" className="aspect-[16/6] w-full object-cover" />
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <Button variant="secondary" size="sm" icon={<RefreshCw className="size-4" />} loading={busy} onClick={choose}>Change banner</Button>
            <Button variant="danger" size="sm" icon={<Trash2 className="size-4" />} onClick={() => onChange(undefined)}>Remove</Button>
          </div>
        </>
      ) : (
        <button type="button" onClick={choose} disabled={busy} className={cn('flex aspect-[16/9] w-full flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed px-4 text-center transition-colors sm:aspect-[16/6]', over ? 'border-primary bg-primary-container' : 'border-brand/50 bg-surface-low hover:bg-primary-container')}>
          <span className="inline-flex size-12 items-center justify-center rounded-full bg-primary text-on-primary"><ImagePlus aria-hidden className="size-6" /></span>
          <span className="text-sm font-bold text-primary">{busy ? 'Preparing picture…' : 'Upload banner'}</span>
          <span className="text-[13px] text-ink-variant">Drag a picture here or click to choose. JPG, PNG or WebP, up to {MAX_MB} MB. A wide picture (1600 × 600) fits best.</span>
        </button>
      )}
      {error && <p role="alert" className="mt-2 text-sm font-bold text-error">{error}</p>}
    </div>
  );
}
