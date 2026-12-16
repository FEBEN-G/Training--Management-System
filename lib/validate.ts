export const isEmail = (s: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s.trim());
/** Ethiopian mobile: 09/07 + 8 digits, or +251/251 9/7 + 8 digits */
export function isEthMobile(s: string) { const d = s.replace(/[\s-]/g, ''); return /^(\+?251|0)[79]\d{8}$/.test(d); }
export function normPhone(s: string) { const d = s.replace(/[\s-]/g, '').replace(/^\+/, ''); return '+251' + d.replace(/^251/, '').replace(/^0/, ''); }
export function pwScore(p: string) { let s = 0; if (p.length >= 8) s++; if (/[A-Z]/.test(p) && /[a-z]/.test(p)) s++; if (/\d/.test(p)) s++; if (/[^A-Za-z0-9]/.test(p) || p.length >= 12) s++; return s; }
