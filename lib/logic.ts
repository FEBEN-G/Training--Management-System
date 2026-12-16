import type { DataState, Registration, Training, User } from './types';
import { uid, todayIso, certCode } from './format';

export const NOW = () => new Date('2026-12-16T09:00:00').getTime();

/** Seats a registration holds (approved individuals = 1, approved group participants) */
export function seatsOf(r: Registration) {
  if (r.status !== 'approved') return 0;
  return r.type === 'group' ? r.participants.filter(p => p.status === 'approved').length : 1;
}
export const seatsTaken = (d: DataState, trainingId: string) => d.registrations.filter(r => r.trainingId === trainingId).reduce((n, r) => n + seatsOf(r), 0);
export const seatsPending = (d: DataState, trainingId: string) =>
  d.registrations.filter(r => r.trainingId === trainingId && r.status === 'pending').reduce((n, r) => n + (r.type === 'group' ? r.participants.length : 1), 0);
export const seatsLeft = (d: DataState, t: Training) => Math.max(0, t.capacity - seatsTaken(d, t.id));

export function groupTotal(t: Training, n: number) {
  const gross = t.fee * n;
  const off = n >= t.discountFrom && t.discountPct > 0 ? Math.round(gross * t.discountPct / 100) : 0;
  return { gross, off, total: gross - off };
}

export interface Flag { id: string; level: 'warn' | 'error' | 'info'; text: string }
export function flagsFor(d: DataState, r: Registration): Flag[] {
  const out: Flag[] = [];
  const t = d.trainings.find(x => x.id === r.trainingId)!;
  const dup = d.registrations.filter(x => x.id !== r.id && x.reference.toLowerCase() === r.reference.toLowerCase());
  if (dup.length) out.push({ id: 'ref', level: 'error', text: `Reference ${r.reference} was also used on another registration.` });
  if (r.amountPaid !== r.expected) out.push({ id: 'amt', level: 'warn', text: `Amount paid (ETB ${r.amountPaid.toLocaleString()}) does not match the expected amount (ETB ${r.expected.toLocaleString()}).` });
  const need = r.type === 'group' ? r.participants.length : 1;
  if (seatsLeft(d, t) < need) out.push({ id: 'cap', level: 'error', text: `Only ${seatsLeft(d, t)} seat(s) left, this needs ${need}.` });
  if (r.type === 'individual') {
    const same = d.registrations.find(x => x.id !== r.id && x.trainingId === r.trainingId && x.userId === r.userId && ['approved', 'pending'].includes(x.status));
    if (same) out.push({ id: 'dupreg', level: 'warn', text: 'This trainee already has another active registration for this training.' });
  }
  const already = r.participants.filter(p => d.registrations.some(x => x.id !== r.id && x.trainingId === r.trainingId && ['approved', 'pending'].includes(x.status)
    && (x.participants.some(q => samePerson(p, q)) || d.users.some(u => u.id === x.userId && x.type === 'individual' && samePerson(p, u)))));
  if (already.length) out.push({ id: 'gdup', level: 'warn', text: `Already registered for this training: ${already.map(p => p.name).join(', ')}.` });
  const missing = r.participants.filter(p => !p.email).length;
  if (missing) out.push({ id: 'email', level: 'info', text: `${missing} participant(s) have no email. They cannot receive a certificate by email.` });
  return out;
}

export function queueMessage(d: DataState, channel: 'email' | 'sms', to: string, subject: string, body?: string) {
  d.messages.unshift({ id: uid('msg'), channel, to, subject, body: body || subject, status: 'sent', time: todayIso(), cost: channel === 'sms' ? 0.9 : undefined });
}
export function logAudit(d: DataState, actor: string, action: string, target: string, detail = '') {
  d.audit.unshift({ id: uid('au'), actor, action, target, detail, time: todayIso() });
}

export function decide(d: DataState, regId: string, decision: 'approved' | 'rejected' | 'correction', reason: string, actor: string, approvedParticipants?: string[]) {
  const r = d.registrations.find(x => x.id === regId); if (!r) return;
  const t = d.trainings.find(x => x.id === r.trainingId)!;
  const u = d.users.find(x => x.id === r.userId)!;
  r.status = decision; r.reviewedAt = todayIso(); r.adminNote = reason || undefined;
  if (r.type === 'group') {
    r.participants.forEach(p => { p.status = decision === 'approved' ? (approvedParticipants && !approvedParticipants.includes(p.id) ? 'removed' : 'approved') : 'pending'; });
  }
  const subj = { approved: `Seat confirmed — ${t.title}`, rejected: `Registration rejected — ${t.title}`, correction: `Correction needed — ${t.title}` }[decision];
  queueMessage(d, 'email', u.email, subj, reason);
  if (decision === 'approved') linkParticipants(d);
  if (decision === 'approved' && !u.smsOptOut) queueMessage(d, 'sms', u.phone, `DBH: Your seat for ${t.title} is confirmed. First session ${t.startDate}.`);
  logAudit(d, actor, `registration.${decision}`, `${u.name} · ${t.title}`, reason || '');
}

export function completionOf(d: DataState, trainingId: string, userId: string) {
  const t = d.trainings.find(x => x.id === trainingId)!;
  const total = t.sessions.length || 1;
  const present = t.sessions.filter(s => d.attendance[`${trainingId}:${userId}:${s.no}`]).length;
  const attendancePct = Math.round((present / total) * 100);
  const gs = d.grades.filter(g => g.trainingId === trainingId && g.userId === userId);
  const gp = gs.reduce((n, g) => n + g.max, 0);
  const score = gs.length ? Math.round(gs.reduce((n, g) => n + g.score, 0) / gp * 100) : null;
  const survey = d.feedback.some(f => f.trainingId === trainingId && f.userId === userId);
  const reasons: string[] = [];
  if (attendancePct < t.completion.minAttendance) reasons.push(`Attendance ${attendancePct}% is below ${t.completion.minAttendance}%`);
  if (score !== null && score < t.completion.passMark) reasons.push(`Score ${score}% is below ${t.completion.passMark}%`);
  if (score === null) reasons.push('No grades yet');
  if (t.completion.requireSurvey && !survey) reasons.push('Survey not submitted');
  return { present, total, attendancePct, score, survey, eligible: reasons.length === 0, reasons };
}

export function approvedUsers(d: DataState, trainingId: string): User[] {
  const ids = new Set<string>();
  d.registrations.filter(r => r.trainingId === trainingId && r.status === 'approved').forEach(r => {
    if (r.type === 'group') r.participants.forEach(p => { if (p.status === 'approved' && p.userId) ids.add(p.userId); });
    else ids.add(r.userId);
  });
  return d.users.filter(u => ids.has(u.id));
}

export function issueCertificates(d: DataState, trainingId: string, userIds: string[], actor: string) {
  const t = d.trainings.find(x => x.id === trainingId)!;
  let n = 0;
  userIds.forEach(userId => {
    if (d.certificates.some(c => c.trainingId === trainingId && c.userId === userId && c.status === 'valid')) return;
    d.certificates.push({ id: uid('c'), code: certCode(), trainingId, userId, issuedAt: todayIso(), status: 'valid' }); n++;
    const u = d.users.find(x => x.id === userId); if (u) queueMessage(d, 'email', u.email, `Your certificate — ${t.title}`);
  });
  if (n) logAudit(d, actor, 'certificate.issued', t.title, `${n} certificate(s)`);
  return n;
}

export interface DupPair { key: string; a: User; b: User; reasons: string[]; score: number }
export function findDuplicates(d: DataState): DupPair[] {
  const us = d.users.filter(u => u.role === 'trainee' && u.active);
  const norm = (s: string) => s.toLowerCase().replace(/[^a-z]/g, '');
  const ph = (s: string) => s.replace(/\D/g, '').slice(-9);
  const out: DupPair[] = [];
  for (let i = 0; i < us.length; i++) for (let j = i + 1; j < us.length; j++) {
    const a = us[i], b = us[j], reasons: string[] = []; let score = 0;
    if (ph(a.phone) === ph(b.phone)) { reasons.push('Same phone'); score += 50; }
    if (norm(a.name) === norm(b.name) && a.birthDate === b.birthDate) { reasons.push('Same name and birth date'); score += 40; }
    else if (norm(a.name).slice(0, 5) === norm(b.name).slice(0, 5) && a.birthDate === b.birthDate) { reasons.push('Similar name, same birth date'); score += 30; }
    if (score >= 30) { const key = [a.id, b.id].sort().join('|'); if (!d.dismissedDuplicates.includes(key)) out.push({ key, a, b, reasons, score: Math.min(99, score + 10) }); }
  }
  return out.sort((x, y) => y.score - x.score);
}

export function mergeUsers(d: DataState, keepId: string, dropId: string, actor: string) {
  const keep = d.users.find(u => u.id === keepId)!, drop = d.users.find(u => u.id === dropId)!;
  d.registrations.forEach(r => { if (r.userId === dropId) r.userId = keepId; });
  d.certificates.forEach(c => { if (c.userId === dropId) c.userId = keepId; });
  d.feedback.forEach(f => { if (f.userId === dropId) f.userId = keepId; });
  d.grades.forEach(g => { if (g.userId === dropId) g.userId = keepId; });
  Object.keys(d.attendance).forEach(k => { const [t, u, s] = k.split(':'); if (u === dropId) { d.attendance[`${t}:${keepId}:${s}`] = d.attendance[k]; delete d.attendance[k]; } });
  d.registrations.forEach(r => r.participants.forEach(p => { if (p.userId === dropId) p.userId = keepId; }));
  keep.mergedEmails = [...(keep.mergedEmails || []), drop.email];
  d.users = d.users.filter(u => u.id !== dropId);
  logAudit(d, actor, 'trainee.merged', `${drop.name} → ${keep.name}`, `Records moved. ${drop.email} kept as alias.`);
}

export const STATUS_TONE: Record<string, 'warn' | 'ok' | 'bad' | 'info' | 'neutral'> = {
  pending: 'warn', approved: 'ok', rejected: 'bad', correction: 'info', cancelled: 'neutral',
  open: 'ok', draft: 'neutral', closed: 'warn', completed: 'info', valid: 'ok', revoked: 'bad', sent: 'info', delivered: 'ok', failed: 'bad',
};

const tail = (s: string) => s.replace(/\D/g, '').slice(-9);
function samePerson(a: { email: string; phone: string }, b: { email: string; phone: string }) {
  return (!!a.email && a.email.toLowerCase() === b.email.toLowerCase()) || (!!a.phone && tail(a.phone) === tail(b.phone));
}

/** Every approved group participant gets a trainee record, so attendance, grades and certificates work per person. Safe to run again. */
export function linkParticipants(d: DataState) {
  d.registrations.filter(r => r.type === 'group' && r.status === 'approved').forEach(r => r.participants.forEach(p => {
    if (p.status !== 'approved' || (p.userId && d.users.some(u => u.id === p.userId))) return;
    const found = d.users.find(u => u.role === 'trainee' && samePerson(p, u));
    if (found) { p.userId = found.id; return; }
    p.userId = 'u-' + p.id;
    d.users.push({ id: p.userId, name: p.name, email: p.email, phone: p.phone, gender: p.gender, birthDate: '', region: 'Addis Ababa', city: '', education: '', occupation: '', employer: r.groupName ?? '', language: 'en', emailVerified: false, smsOptOut: false, role: 'trainee', createdAt: r.reviewedAt ?? r.submittedAt, active: true });
  }));
}
