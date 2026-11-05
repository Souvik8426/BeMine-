import { createContext, useCallback, useContext, useLayoutEffect, useState, type ReactNode } from 'react';
import { flushSync } from 'react-dom';
import type { Theme } from '../../shared/types';

interface ThemeCtx {
  theme: Theme;
  /** Switch theme. Pass the click origin to get a circular reveal. */
  setTheme: (t: Theme, origin?: { x: number; y: number }) => void;
}

const Ctx = createContext<ThemeCtx | null>(null);
const KEY = 'bemine:theme';

function readStored(): Theme {
  try {
    const v = localStorage.getItem(KEY);
    if (v === 'romantic' || v === 'tease') return v;
  } catch {
    /* storage unavailable */
  }
  return 'romantic';
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<Theme>(readStored);

  useLayoutEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'romantic' ? '#14060d' : '#fff5e8');
  }, [theme]);

  const setTheme = useCallback((t: Theme, origin?: { x: number; y: number }) => {
    const apply = () => {
      setThemeState(t);
    };
    try {
      localStorage.setItem(KEY, t);
    } catch {
      /* ignore */
    }
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const doc = document as Document & { startViewTransition?: (cb: () => void) => unknown };
    if (!origin || reduce || !doc.startViewTransition) return apply();
    document.documentElement.style.setProperty('--vt-x', `${origin.x}px`);
    document.documentElement.style.setProperty('--vt-y', `${origin.y}px`);
    doc.startViewTransition(() => flushSync(apply));
  }, []);

  return <Ctx.Provider value={{ theme, setTheme }}>{children}</Ctx.Provider>;
}

export function useTheme() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useTheme outside ThemeProvider');
  return v;
}
