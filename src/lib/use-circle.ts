'use client';

import { useCallback, useEffect, useState } from 'react';
import { ApiError, api } from './api';
import type { OwnerView } from './circle';
import { getMine, setMine, type Mine } from './device';
import type { LessonId } from './lessons';

type Made = { code?: string; id?: string; token?: string; view: OwnerView };

/** The owner's side: their key on this phone, and the latest picture of their group. */
export function useCircle() {
  const [ready, setReady] = useState(false);
  const [mine, setMineState] = useState<Mine | null>(null);
  const [view, setView] = useState<OwnerView | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    setMineState(getMine());
    setReady(true);
  }, []);

  const keep = useCallback((m: Mine | null) => {
    setMineState(m);
    return setMine(m);
  }, []);

  const refresh = useCallback(async () => {
    const m = getMine();
    if (!m) return;
    try {
      setView(await api<OwnerView>('/api/circle', { 'x-key': m.key }));
      setError(null);
      setGone(false);
    } catch (e) {
      if (e instanceof ApiError && e.status === 404) setGone(true);
      else setError(e instanceof Error ? e.message : String(e));
    }
  }, []);

  const create = useCallback(async (name: string) => {
    const { key } = await api<{ key: string }>('/api/circle', {}, 'POST', { name });
    if (!keep({ key, codes: {} })) throw new Error('This browser won\u2019t save anything, so your group would be lost. Try a normal window instead of a private one.');
    await refresh();
  }, [keep, refresh]);

  const change = useCallback(async (body: Record<string, unknown>) => {
    const m = getMine();
    if (!m) throw new Error('Set up your group first.');
    const made = await api<Made>('/api/circle', { 'x-key': m.key }, 'PATCH', body);
    if (made.code && made.id) keep({ ...m, codes: { ...m.codes, [made.id]: made.code } });
    if (made.token) keep({ ...m, token: made.token });
    setView(made.view);
    setError(null);
    return made;
  }, [keep]);

  const eraseAll = useCallback(async () => {
    const m = getMine();
    if (m) await api('/api/circle', { 'x-key': m.key }, 'DELETE');
    keep(null);
    setView(null);
  }, [keep]);

  /** What to teach someone. Kept on this phone only. */
  const teach = useCallback((id: string, lesson: LessonId | null) => {
    const m = getMine();
    if (!m) return;
    const { [id]: _old, ...others } = m.lessons ?? {};
    keep({ ...m, lessons: lesson ? { ...others, [id]: lesson } : others });
  }, [keep]);

  const forget = useCallback(() => { keep(null); setView(null); setGone(false); }, [keep]);

  return { ready, mine, view, error, gone, refresh, create, change, eraseAll, forget, teach };
}
