import { useEffect, useSyncExternalStore } from 'react';
import type { Gif, Mood } from '../../shared/types';
import { api } from './api';

/**
 * Tiny global cache of GIF search results, keyed by query.
 * Components subscribe; the create form resolves the chosen GIF synchronously on submit.
 */
type Entry = { status: 'loading' | 'done'; gifs: Gif[] };
const cache = new Map<string, Entry>();
const listeners = new Set<() => void>();
let version = 0;

function emit() {
  version++;
  listeners.forEach((l) => l());
}

export function ensureQuery(q: string, mood: Mood) {
  const key = `${mood}|${q}`;
  if (cache.has(key)) return;
  cache.set(key, { status: 'loading', gifs: [] });
  emit();
  api
    .gifs(q, mood)
    .then((r) => cache.set(key, { status: 'done', gifs: r.gifs.map((g) => ({ ...g, mood })) }))
    .catch(() => cache.set(key, { status: 'done', gifs: [] }))
    .finally(emit);
}

export function fallbackGif(mood: Mood): Gif {
  return { source: 'fallback', url: '', width: 1, height: 1, mood };
}

/** Resolve the gif for a query + shuffle index. Falls back to built-in art. */
export function resolveGif(q: string, mood: Mood, index: number): { gif: Gif; loading: boolean; count: number } {
  const e = cache.get(`${mood}|${q}`);
  if (!e || e.status === 'loading') return { gif: fallbackGif(mood), loading: true, count: 0 };
  if (!e.gifs.length) return { gif: fallbackGif(mood), loading: false, count: 0 };
  return { gif: e.gifs[((index % e.gifs.length) + e.gifs.length) % e.gifs.length], loading: false, count: e.gifs.length };
}

export function useGif(q: string, mood: Mood, index: number) {
  useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => version,
  );
  useEffect(() => {
    const t = setTimeout(() => ensureQuery(q, mood), 450);
    return () => clearTimeout(t);
  }, [q, mood]);
  return resolveGif(q, mood, index);
}

/** Resolve many gifs at once (for the full draft / preview). */
export function useGifs(items: { q: string; mood: Mood; index: number }[]) {
  useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => version,
  );
  const sig = items.map((i) => `${i.mood}|${i.q}`).join('\n');
  useEffect(() => {
    const t = setTimeout(() => items.forEach((i) => ensureQuery(i.q, i.mood)), 600);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sig]);
  return items.map((i) => resolveGif(i.q, i.mood, i.index));
}
