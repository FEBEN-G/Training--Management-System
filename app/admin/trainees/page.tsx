'use client';
import { useUrlState } from '@/lib/url';
import { useMemo } from 'react';
import { useApp } from '@/lib/providers';
import { phone as fmtPhone } from '@/lib/format';
import { findDuplicates } from '@/lib/logic';
import { Badge, Button, Card, Empty, LinkButton, PageHeader, Pager, SearchInput, Select, Toolbar, usePaged } from '@/components/ui';
import { ResponsiveTable, downloadCsv } from '@/components/admin';
import { REGIONS, EDUCATION } from '@/lib/seed';

export default function Trainees() {
  const { data, toast } = useApp();
  const [q, setQ] = useUrlState('q', ''); const [region, setRegion] = useUrlState('region', 'all'); const [gender, setGender] = useUrlState('gender', 'all'); const [tr, setTr] = useUrlState('training', 'all');
  const [edu, setEdu] = useUrlState('education', 'all'); const [order, setOrder] = useUrlState('sort', 'name'); const [status, setStatus] = useUrlState('status', 'all');
  const rows = useMemo(() => data.users.filter(u => u.role === 'trainee' && u.active === (status !== 'inactive')).filter(u =>
    (edu === 'all' || u.education === edu) &&
    (region === 'all' || u.region === region) && (gender === 'all' || u.gender === gender) &&
    (tr === 'all' || data.registrations.some(r => r.userId === u.id && r.trainingId === tr)) &&
    (!q || (u.name + u.email + u.phone + u.employer).toLowerCase().includes(q.toLowerCase()))).sort((a, b) => order === 'new' ? b.createdAt.localeCompare(a.createdAt) : a.name.localeCompare(b.name)), [data, q, region, gender, tr, edu, order, status]);
  const dups = new Set(findDuplicates(data).flatMap(x => [x.a.id, x.b.id]));
  const shown = rows.filter(u => status === 'all' || status === 'inactive' || (status === 'duplicate') === dups.has(u.id));
  const p = usePaged(shown, 12);
  const code = (id: string) => 'DBH-TR-' + id.replace(/^u-?/, '').toUpperCase().padStart(4, '0');
  const regs = (id: string) => data.registrations.filter(r => r.userId === id && r.status !== 'cancelled').length;
  const certs = (id: string) => data.certificates.filter(c => c.userId === id && c.status === 'valid').length;
  return (
    <div>
      <PageHeader title="Trainees" sub="Find trainee records, registrations and potential duplicates." />
      <Toolbar>
      <div className="grid gap-3 md:grid-cols-2">
        <div><p className="eyebrow mb-1.5">Search</p><SearchInput value={q} onChange={v => { setQ(v); p.setPage(1); }} placeholder="Name, email or phone" /></div>
        <div><p className="eyebrow mb-1.5">Account status</p><Select aria-label="Account status" value={status} onChange={e => { setStatus(e.target.value); p.setPage(1); }}><option value="all">All statuses</option><option value="active">Active</option><option value="duplicate">Possible duplicate</option><option value="inactive">Deactivated</option></Select></div>
      </div>
      <details className="mt-3">
        <summary className="cursor-pointer text-[13px] font-bold">More filters</summary>
        <div className="mt-2 grid gap-3 md:grid-cols-3">
          <Select aria-label="Region" value={region} onChange={e => { setRegion(e.target.value); p.setPage(1); }}><option value="all">All regions</option>{REGIONS.map(r => <option key={r}>{r}</option>)}</Select>
          <Select aria-label="Gender" value={gender} onChange={e => { setGender(e.target.value); p.setPage(1); }}><option value="all">All genders</option><option>Female</option><option>Male</option></Select>
          <Select aria-label="Education" value={edu} onChange={e => { setEdu(e.target.value); p.setPage(1); }}><option value="all">All education levels</option>{EDUCATION.map(x => <option key={x}>{x}</option>)}</Select>
          <Select aria-label="Sort by" value={order} onChange={e => setOrder(e.target.value)}><option value="name">Name A–Z</option><option value="new">Newest first</option></Select>
          <Select aria-label="Training" value={tr} onChange={e => { setTr(e.target.value); p.setPage(1); }}><option value="all">Any training</option>{data.trainings.filter(t => t.status !== 'draft').map(t => <option key={t.id} value={t.id}>{t.title}</option>)}</Select>
        </div>
      </details>
      </Toolbar>
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <p className="eyebrow">{shown.length} trainee records</p>
        <div className="flex gap-2">
          <Button variant="secondary" onClick={() => { downloadCsv('trainees.csv', [['Name', 'Email', 'Phone', 'Gender', 'Region', 'City', 'Education', 'Occupation', 'Employer', 'Registrations', 'Certificates'], ...shown.map(u => [u.name, u.email, u.phone, u.gender, u.region, u.city, u.education, u.occupation, u.employer, regs(u.id), certs(u.id)])]); toast('CSV downloaded'); }}>Export CSV</Button>
          <LinkButton href="/admin/duplicates">Review duplicates</LinkButton>
        </div>
      </div>
      <div className="mt-4">
        <ResponsiveTable rows={p.slice} href={u => `/admin/trainees/${u.id}`}
          empty={<Card><Empty title="No trainees found" sub="Try different filters." /></Card>}
          cols={[
            { key: 'n', label: 'Name', render: u => <div><p className="font-bold">{u.name}</p><p className="text-[13px] text-ink-variant">{u.employer || fmtPhone(u.phone)}</p></div> },
            { key: 'i', label: 'Trainee ID', render: u => <span className="num text-ink-variant">{code(u.id)}</span> },
            { key: 'e', label: 'Email', render: u => <span className="break-all text-ink-variant">{u.email}</span> },
            { key: 's', label: 'Status', render: u => dups.has(u.id) ? <Badge tone="warn">Duplicate</Badge> : <Badge tone="ok">Active</Badge> },
          ]}
          card={u => <div><div className="flex items-start justify-between gap-2"><p className="min-w-0 truncate font-bold">{u.name}</p>{dups.has(u.id) ? <Badge tone="warn">Duplicate</Badge> : <Badge tone="ok">Active</Badge>}</div><p className="mt-1 truncate text-ink-variant">{u.email}</p><p className="num mt-1 text-[13px] text-ink-variant">{code(u.id)} · {regs(u.id)} trainings · {certs(u.id)} certificates</p></div>} />
        <Pager {...p} />
      </div>
    </div>
  );
}
