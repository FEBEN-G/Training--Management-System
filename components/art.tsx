'use client';
import { useEffect, useState } from 'react';
import { BarChart3, ClipboardList, Cpu, Crown, GraduationCap, Lightbulb, Presentation, Target, TrendingUp, Truck, type LucideIcon } from 'lucide-react';
import { useApp } from '@/lib/providers';
import type { Training } from '@/lib/types';
import { cn } from './ui';

/* Original artwork in the logo blues. The two offset bars come from the DBH mark. */

const ICONS: [RegExp, LucideIcon][] = [
  [/trainer/i, Presentation], [/digital|literacy/i, Cpu], [/leadership/i, Crown], [/executive|mentor/i, TrendingUp], [/entrepreneur|innovation/i, Lightbulb],
  [/project/i, ClipboardList], [/monitoring|evaluation/i, BarChart3], [/strateg/i, Target], [/logistic|supply/i, Truck],
];
export const categoryIcon = (name = '') => ICONS.find(([re]) => re.test(name))?.[1] ?? GraduationCap;

const SHADES = ['from-[#4c77bb] to-[#2b4a80]', 'from-[#3f6fbd] to-[#16294d]', 'from-[#5b8bd0] to-[#335a99]', 'from-[#2f5597] to-[#4c77bb]'];

/** A training's cover: the photo an admin uploaded, or drawn art for its category. */
export function Cover({ t, className, iconSize = 'size-12' }: { t: Training; className?: string; iconSize?: string }) {
  const { data } = useApp();
  const Icon = categoryIcon(data.categories.find(c => c.id === t.categoryId)?.name);
  if (t.banner) return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={t.banner} alt="" className={cn('object-cover', className)} />
  );
  return (
    <div aria-hidden className={cn('relative overflow-hidden bg-gradient-to-br text-white', SHADES[t.tone % SHADES.length], className)}>
      <svg className="absolute inset-0 size-full" viewBox="0 0 320 160" preserveAspectRatio="xMidYMid slice" fill="#fff">
        <circle cx="270" cy="30" r="78" opacity=".08" /><circle cx="270" cy="30" r="46" opacity=".08" />
        <rect x="24" y="120" width="128" height="10" rx="2" opacity=".22" /><rect x="70" y="138" width="128" height="10" rx="2" opacity=".12" />
        <g opacity=".18">{[0, 1, 2, 3, 4].map(i => [0, 1, 2].map(j => <circle key={`${i}-${j}`} cx={24 + i * 14} cy={24 + j * 14} r="2" />))}</g>
      </svg>
      <span className="absolute inset-0 flex items-center justify-center">
        <span className="flex items-center justify-center rounded-2xl border border-white/25 bg-white/15 p-3.5 backdrop-blur-sm transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-110"><Icon className={iconSize} strokeWidth={1.6} /></span>
      </span>
    </div>
  );
}

/** A trainer at the board with three learners. */
export function ClassroomArt({ className }: { className?: string }) {
  const head = (x: number, y: number, skin: string, shirt: string, hair: string) => (
    <g transform={`translate(${x} ${y})`}>
      <path d="M-34 70c0-26 15-40 34-40s34 14 34 40z" fill={shirt} />
      <circle cy="12" r="19" fill={skin} /><path d="M-20 12c-2-30 42-30 40 0-8-12-30-14-40 0z" fill={hair} />
    </g>
  );
  return (
    <svg viewBox="0 0 520 380" role="img" aria-label="Illustration of a trainer presenting to three participants" className={cn('h-auto w-full', className)}>
      <rect x="20" y="20" width="480" height="300" rx="28" fill="#e8f0fb" />
      <circle cx="455" cy="62" r="46" fill="#d3e1f6" /><circle cx="60" cy="270" r="30" fill="#d3e1f6" />
      {/* screen */}
      <rect x="70" y="52" width="270" height="170" rx="14" fill="#fff" stroke="#4c77bb" strokeWidth="4" />
      <rect x="90" y="72" width="110" height="9" rx="4" fill="#16294d" /><rect x="90" y="90" width="76" height="7" rx="3" fill="#b9c9e6" />
      {[[96, 46], [130, 70], [164, 58], [198, 96]].map(([x, h]) => <rect key={x} className="art-bar" x={x} y={204 - h} width="22" height={h} rx="5" fill="#4c77bb" />)}
      <circle cx="279" cy="157" r="36" fill="none" stroke="#d3e1f6" strokeWidth="16" /><path d="M279 121a36 36 0 0 1 31 54" fill="none" stroke="#4c77bb" strokeWidth="16" strokeLinecap="round" />
      {/* trainer */}
      <g transform="translate(400 118)">
        <path d="M-34 150l6-66c2-22 16-32 30-32s28 10 30 32l6 66z" fill="#2b4a80" />
        <path d="M-22 82l-46-30" stroke="#2b4a80" strokeWidth="15" strokeLinecap="round" /><circle cx="-70" cy="51" r="9" fill="#8d5524" />
        <circle cx="2" cy="26" r="22" fill="#8d5524" /><path d="M-21 26c-3-36 49-36 46 0-10-15-34-17-46 0z" fill="#1b1b22" />
        <path d="M-6 54l8 14 8-14z" fill="#fff" />
      </g>
      {/* table and learners */}
      {head(122, 248, '#a0673b', '#4c77bb', '#1b1b22')}
      {head(232, 252, '#c68642', '#16294d', '#2a1a12')}
      {head(342, 248, '#7a4a24', '#6f97d6', '#14141a')}
      <rect x="44" y="312" width="432" height="18" rx="9" fill="#16294d" />
      <rect x="92" y="290" width="58" height="24" rx="4" fill="#fff" stroke="#b9c9e6" strokeWidth="2" /><rect x="312" y="290" width="58" height="24" rx="4" fill="#fff" stroke="#b9c9e6" strokeWidth="2" />
      <rect x="212" y="306" width="42" height="7" rx="3" fill="#f2b134" />
      <rect x="120" y="345" width="200" height="11" rx="5" fill="#4c77bb" opacity=".35" /><rect x="190" y="362" width="200" height="11" rx="5" fill="#4c77bb" opacity=".18" />
    </svg>
  );
}

export function EmptyArt() {
  return (
    <svg viewBox="0 0 120 90" aria-hidden className="mb-4 h-20 w-auto">
      <ellipse cx="60" cy="80" rx="46" ry="6" fill="#4c77bb" opacity=".15" />
      <rect x="30" y="14" width="52" height="62" rx="8" fill="#4c77bb" opacity=".16" />
      <rect x="40" y="8" width="52" height="62" rx="8" fill="var(--color-surface)" stroke="#4c77bb" strokeWidth="2.5" />
      <rect x="50" y="22" width="32" height="5" rx="2.5" fill="#4c77bb" /><rect x="50" y="34" width="24" height="4" rx="2" fill="#4c77bb" opacity=".35" /><rect x="50" y="44" width="28" height="4" rx="2" fill="#4c77bb" opacity=".35" />
      <circle cx="90" cy="62" r="13" fill="#4c77bb" /><path d="M84 62l4 4 8-8" stroke="#fff" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Counts up once when shown. Shows the real value straight away if the page is in the background. */
export function CountUp({ value }: { value: number }) {
  const [n, setN] = useState(value);
  useEffect(() => {
    if (document.hidden || window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setN(value); return; }
    let i = 0; setN(0);
    const id = setInterval(() => { i++; setN(Math.round(value * (1 - Math.pow(1 - i / 24, 3)))); if (i >= 24) clearInterval(id); }, 30);
    return () => clearInterval(id);
  }, [value]);
  return <>{n}</>;
}
