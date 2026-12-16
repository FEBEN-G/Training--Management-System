'use client';
import { useApp } from '@/lib/providers';
import { fdate } from '@/lib/format';
import { QR, useOrigin } from './training';

export function CertificatePreview({ name, training, dates, code, issued, revoked }: { name: string; training: string; dates: string; code: string; issued: string; revoked?: boolean }) {
  const { data } = useApp(); const s = data.settings; const origin = useOrigin();
  const mins = (x: string) => Number(x.slice(0, 2)) * 60 + Number(x.slice(3, 5));
  const hours = Math.round((data.trainings.find(t => t.title === training)?.sessions.reduce((n, x) => n + mins(x.end) - mins(x.start), 0) ?? 0) / 60);
  return (
    <div className="print-area relative aspect-[1.414/1] w-full overflow-hidden rounded-lg border border-outline-variant bg-white text-black [--color-ink:#111] [--color-ink-variant:#444] [--color-outline:#888] [--color-primary:#000]" role="img" aria-label={`Certificate for ${name}, ${training}`}>
      <div className="absolute inset-[3%] rounded border-[3px] border-primary" /><div className="absolute inset-[4.2%] rounded-sm border border-[#999]" />
      <div className="relative flex h-full flex-col items-center justify-between px-[9%] py-[7%] text-center" style={{ containerType: 'inline-size' }}>
        <div className="flex flex-col items-center">{/* eslint-disable-next-line @next/next/no-img-element */}
<img src="/dbh-mark.png" alt="DBH logo" width={120} height={76} className="mb-1 h-auto w-[12cqw]" /><p className="font-headline font-extrabold text-primary" style={{ fontSize: 'clamp(9px, 2.8cqw, 18px)', letterSpacing: '0.08em' }}>DBH TRAINING AND RESEARCH DEVELOPMENT PLC</p>
          <p className="mt-0.5 text-outline" style={{ fontSize: 'clamp(6px, 1.7cqw, 11px)' }}>{s.motto}</p></div>
        <div><p className="font-headline text-ink-variant" style={{ fontSize: 'clamp(8px, 2.4cqw, 15px)' }}>Certificate of completion</p>
          <p className="mt-1 text-ink-variant" style={{ fontSize: 'clamp(6px, 1.7cqw, 11px)' }}>This is to certify that</p>
          <p className="font-headline font-extrabold text-primary" style={{ fontSize: 'clamp(14px, 5.2cqw, 34px)', lineHeight: 1.15 }}>{name}</p>
          <p className="mt-1 text-ink-variant" style={{ fontSize: 'clamp(6px, 1.7cqw, 11px)' }}>has successfully completed</p>
          <p className="font-headline font-bold text-ink" style={{ fontSize: 'clamp(10px, 3.3cqw, 21px)' }}>{training}</p>
          <p className="text-ink-variant" style={{ fontSize: 'clamp(6px, 1.6cqw, 10px)' }}>{dates}{hours ? ` · ${hours} hours` : ''}</p></div>
        <div className="flex w-full items-end justify-between">
          <div className="text-left"><div className="mb-0.5 h-px w-[18cqw] bg-ink" /><p className="font-semibold" style={{ fontSize: 'clamp(6px, 1.8cqw, 11px)' }}>{s.signatory}</p><p className="text-ink-variant" style={{ fontSize: 'clamp(5px, 1.4cqw, 9px)' }}>{s.signatoryTitle}</p></div>
          <div className="text-center"><p className="num text-ink-variant" style={{ fontSize: 'clamp(5px, 1.5cqw, 9px)' }}>Issued {fdate(issued)}</p><p className="num font-bold text-primary" style={{ fontSize: 'clamp(7px, 2cqw, 12px)' }}>{code}</p></div>
          <div className="w-[13cqw]"><QR value={`${origin}/verify-certificate?code=${code}`} size={80} /></div>
        </div>
      </div>
      {revoked && <div className="absolute inset-0 flex items-center justify-center bg-white/60"><span className="-rotate-12 rounded border-4 border-error px-4 py-1 font-headline text-3xl font-extrabold text-error">REVOKED</span></div>}
    </div>
  );
}
