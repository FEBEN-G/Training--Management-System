'use client';
import { useCallback } from 'react';
import { useApp } from '@/lib/providers';
import { phrase } from '@/lib/i18n';

/** Translates plain text when Amharic is on; anything else is returned as it is. */
export function useTx() {
  const { lang } = useApp();
  return useCallback(<T,>(x: T): T => (typeof x === 'string' ? (phrase(lang, x) as T) : x), [lang]);
}
export function Tx({ children }: { children: string }) { return <>{useTx()(children)}</>; }
