'use client';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type { DataState, Lang, User } from './types';
import { buildSeed } from './seed';
import { translate } from './i18n';
import { linkParticipants } from './logic';

interface Toast { id: number; msg: string; kind: 'ok' | 'err' | 'info' }
interface Ctx {
  data: DataState; me: User | null; ready: boolean; lang: Lang; toasts: Toast[];
  update: (fn: (d: DataState) => void) => void;
  setLang: (l: Lang) => void;
  toggleTheme: () => void; dark: boolean;
  signIn: (email: string, password: string) => string | null;
  signInAs: (userId: string) => void;
  signUp: (u: { name: string; email: string; phone: string; password: string }) => string | null;
  signOut: () => void;
  toast: (msg: string, kind?: Toast['kind']) => void;
  dismissToast: (id: number) => void;
  resetDemo: () => void;
  t: (key: string, fallback: string) => string;
}
const seeded = () => { const d = buildSeed(); linkParticipants(d); return d; };
const C = createContext<Ctx | null>(null);
const KEY = 'dbh-hub-data-v1', SKEY = 'dbh-hub-session-v1', LKEY = 'dbh-hub-lang-v1';

export function Providers({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<DataState>(seeded);
  const [meId, setMeId] = useState<string | null>(null);
  const [lang, setLangState] = useState<Lang>('en');
  const [ready, setReady] = useState(false);
  const [dark, setDark] = useState(false);
  useEffect(() => { setDark(document.documentElement.classList.contains('dark')); }, []);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const tid = useRef(0);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY); if (raw) { const d: DataState = JSON.parse(raw); linkParticipants(d); setData(d); }
      setMeId(localStorage.getItem(SKEY)); const l = localStorage.getItem(LKEY) as Lang | null; if (l) setLangState(l);
    } catch { /* ignore corrupt storage */ }
    setReady(true);
  }, []);
  useEffect(() => { if (ready) try { localStorage.setItem(KEY, JSON.stringify(data)); } catch { setToasts(t => t.some(x => x.id === -1) ? t : [...t, { id: -1, kind: 'err', msg: 'This browser is out of space, so the last change will be lost on reload. Remove a banner or two.' }]); } }, [data, ready]);
  useEffect(() => { document.documentElement.lang = lang === 'am' ? 'am' : 'en'; }, [lang]);

  const update = useCallback((fn: (d: DataState) => void) => { setData(prev => { const n = structuredClone(prev); fn(n); return n; }); }, []);
  const toast = useCallback((msg: string, kind: Toast['kind'] = 'ok') => {
    const id = ++tid.current; setToasts(t => [...t, { id, msg, kind }]); setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 4200);
  }, []);
  const setLang = useCallback((l: Lang) => { setLangState(l); localStorage.setItem(LKEY, l); }, []);
  const setSession = (id: string | null) => { setMeId(id); if (id) localStorage.setItem(SKEY, id); else localStorage.removeItem(SKEY); };

  const me = useMemo(() => data.users.find(u => u.id === meId && u.active) ?? null, [data.users, meId]);

  const value: Ctx = {
    data, me, ready, lang, toasts, update, setLang, toast, dark,
    toggleTheme: () => { const n = !dark; setDark(n); document.documentElement.classList.toggle('dark', n); localStorage.setItem('dbh-hub-theme', n ? 'dark' : 'light'); },
    dismissToast: id => setToasts(t => t.filter(x => x.id !== id)),
    signIn: (email, password) => {
      const u = data.users.find(x => x.active && !!email.trim() && (x.email.toLowerCase() === email.trim().toLowerCase() || x.mergedEmails?.includes(email.trim().toLowerCase())));
      if (!u || password.length < 8) return 'Email or password is incorrect.';
      setSession(u.id); return null;
    },
    signInAs: id => setSession(id),
    signUp: ({ name, email, phone, password }) => {
      if (data.users.some(u => u.email.toLowerCase() === email.trim().toLowerCase())) return 'An account with this email already exists. Try signing in.';
      if (password.length < 8) return 'Password must be at least 8 characters.';
      const id = 'u' + Math.random().toString(36).slice(2, 8);
      update(d => { d.users.push({ id, name, email: email.trim(), phone, gender: '', birthDate: '', region: 'Addis Ababa', city: '', education: '', occupation: '', employer: '', language: lang, emailVerified: false, smsOptOut: false, role: 'trainee', createdAt: new Date().toISOString(), active: true }); });
      setSession(id); return null;
    },
    signOut: () => setSession(null),
    resetDemo: () => { localStorage.removeItem(KEY); setData(seeded()); toast('Demo data restored.', 'info'); },
    t: (key, fallback) => translate(lang, key, fallback),
  };
  return <C.Provider value={value}>{children}</C.Provider>;
}

export function useApp() { const v = useContext(C); if (!v) throw new Error('Providers missing'); return v; }
