'use client';
import { Tx } from '@/components/tx';
import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useApp } from '@/lib/providers';
import { Banner, Button, Chips, Empty, Pager, SearchInput, Select, usePaged } from '@/components/ui';
import { TrainingCard } from '@/components/training';
import { ClassroomArt } from '@/components/art';
import { Award, ClipboardList } from 'lucide-react';

export default function Catalog() {
  const { data, me } = useApp();
  const [q, setQ] = useState(''); const [cat, setCat] = useState('all'); const [mode, setMode] = useState('all'); const [sort, setSort] = useState('start');
  const [filters, setFilters] = useState(false);
  const list = useMemo(() => {
    let l = data.trainings.filter(t => t.visibility === 'public' && t.status !== 'draft');
    if (cat !== 'all') l = l.filter(t => t.categoryId === cat);
    if (mode !== 'all') l = l.filter(t => t.mode === mode);
    if (q) l = l.filter(t => (t.title + t.description + t.audience).toLowerCase().includes(q.toLowerCase()));
    const rank = (s: string) => ({ open: 0, completed: 2 }[s] ?? 1);
    return [...l].sort((a, b) => rank(a.status) - rank(b.status) || (sort === 'fee' ? a.fee - b.fee : a.startDate.localeCompare(b.startDate)));
  }, [data.trainings, q, cat, mode, sort]);
  const p = usePaged(list, 9);
  const fix = data.registrations.filter(r => r.userId === me?.id && r.status === 'correction');
  const cats = data.categories.filter(c => data.trainings.some(t => t.categoryId === c.id && t.visibility === 'public'));
  const active = [cat !== 'all', mode !== 'all', sort !== 'start'].filter(Boolean).length;
  const clear = () => { setQ(''); setCat('all'); setMode('all'); setSort('start'); p.setPage(1); };
  return (
    <div>
      <div className="relative mb-5 overflow-hidden rounded-2xl bg-gradient-to-br from-[#4c77bb] to-[#16294d] p-5 text-[#fff] shadow-lift md:flex md:items-center md:gap-6 md:p-8">
        <div className="relative min-w-0 flex-1">
          <p className="text-sm font-bold text-[#dbe7ff]"><Tx>{"Welcome back"}</Tx>, {me?.name.split(' ')[0]}</p>
          <h1 className="mt-1 text-2xl font-extrabold md:text-[32px] md:leading-10"><Tx>{"Training catalog"}</Tx></h1>
          <p className="mt-2 max-w-md text-[#dbe7ff]"><Tx>{"Explore upcoming cohorts and reserve your place."}</Tx></p>
          <div className="mt-4 flex flex-wrap gap-2">{([[ClipboardList, '/app/registrations', 'My registrations'], [Award, '/app/certificates', 'Certificates']] as const).map(([I, href, label]) => <Link key={href} href={href} className="inline-flex h-10 items-center gap-2 rounded-lg bg-white/15 px-3.5 text-sm font-bold hover:bg-white/25"><I aria-hidden className="size-4" /><Tx>{label}</Tx></Link>)}</div>
        </div>
        <div className="hidden w-[260px] shrink-0 md:block"><ClassroomArt /></div>
      </div>
      {fix.length > 0 && <div className="mb-4"><Banner tone="warn" title={`${fix.length} registration needs your attention`} action={<Link className="font-bold underline" href={`/app/registrations/${fix[0].id}`}><Tx>{"Fix and resubmit →"}</Tx></Link>}>An administrator asked you to correct something.</Banner></div>}
      <div className="flex items-center gap-2">
        <SearchInput className="min-w-0 flex-1" value={q} onChange={v => { setQ(v); p.setPage(1); }} placeholder="Search by topic or training" />
        <Button variant="secondary" className="shrink-0" aria-expanded={filters} onClick={() => setFilters(!filters)}>Filters{active > 0 ? ` (${active})` : ''}</Button>
      </div>
      {filters && (
        <div className="mt-3 rounded-lg border border-outline-variant p-4">
          <div className="grid grid-cols-2 gap-3 md:max-w-md">
            <Select aria-label="Format" value={mode} onChange={e => { setMode(e.target.value); p.setPage(1); }}><option value="all">All formats</option><option>In person</option><option>Online</option><option>Hybrid</option></Select>
            <Select aria-label="Sort" value={sort} onChange={e => setSort(e.target.value)}><option value="start">Soonest first</option><option value="fee">Lowest fee</option></Select>
          </div>
          <p className="eyebrow mb-1.5 mt-4"><Tx>{"Category"}</Tx></p>
          <Chips value={cat} onChange={v => { setCat(v); p.setPage(1); }} options={[{ value: 'all', label: 'All' }, ...cats.map(c => ({ value: c.id, label: c.name }))]} />
          <button onClick={clear} className="mt-3 text-sm font-bold underline"><Tx>{"Clear filters"}</Tx></button>
        </div>
      )}
      <p className="eyebrow mt-6">{list.length} {list.length === 1 ? 'training' : 'trainings'}</p>
      {list.length === 0 ? <Empty title="No trainings found" sub="Try a different search or clear the filters." action={<button className="font-bold underline" onClick={clear}><Tx>{"Clear filters"}</Tx></button>} /> : (
        <>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{p.slice.map(t => <TrainingCard key={t.id} t={t} href={`/app/trainings/${t.slug}`} />)}</div>
          <Pager {...p} />
        </>
      )}
    </div>
  );
}
