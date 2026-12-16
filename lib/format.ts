export const etb = (n: number) => `ETB ${Math.round(n).toLocaleString('en-US')}`;
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export function fdate(s?: string) {
  if (!s) return '—';
  const d = new Date(s.length === 10 ? s + 'T12:00:00' : s);
  if (isNaN(d.getTime())) return '—';
  return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
}
export function ftime(s?: string) {
  if (!s) return '';
  const d = new Date(s); return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}
export function ago(s: string, now = Date.now()) {
  const m = Math.max(0, Math.round((now - new Date(s).getTime()) / 60000));
  if (m < 1) return 'just now'; if (m < 60) return `${m} min ago`;
  const h = Math.round(m / 60); if (h < 24) return `${h} h ago`;
  const d = Math.round(h / 24); return d === 1 ? 'yesterday' : `${d} days ago`;
}
export function hoursSince(s: string, now = Date.now()) { return Math.max(0, Math.round((now - new Date(s).getTime()) / 3600000)); }
export function phone(p: string) {
  const d = p.replace(/\D/g, '').replace(/^0/, '251'); const n = d.startsWith('251') ? d.slice(3) : d;
  return n.length === 9 ? `+251 ${n.slice(0, 2)} ${n.slice(2, 5)} ${n.slice(5)}` : p;
}
export const initials = (n: string) => n.split(' ').filter(Boolean).slice(0, 2).map(w => w[0]).join('').toUpperCase();
export const uid = (p = 'id') => `${p}-${Math.random().toString(36).slice(2, 9)}`;
export const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
export function certCode() { const c = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; let s = ''; for (let i = 0; i < 8; i++) s += c[Math.floor(Math.random() * c.length)]; return `DBH-${s.slice(0, 4)}-${s.slice(4)}`; }
export const todayIso = () => new Date().toISOString();
