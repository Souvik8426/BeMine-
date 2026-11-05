import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import type { Theme } from '../../shared/types';
import { Logo } from './Logo';
import { useTheme } from '@/lib/theme';
import { cn } from '@/lib/cn';

export function Header({ showToggle = true }: { showToggle?: boolean }) {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 12);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  return (
    <header
      className={cn(
        'sticky top-0 z-30 transition-[background-color,border-color,backdrop-filter] duration-300',
        scrolled
          ? 'border-b backdrop-blur-xl romantic:border-white/[0.06] romantic:bg-[#12050c]/70 tease:border-ink/10 tease:bg-[#fff5e8]/85'
          : 'border-b border-transparent',
      )}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:h-20">
        <Logo />
        {showToggle && <ThemeToggle />}
      </div>
    </header>
  );
}

function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const opts: { t: Theme; label: string; e: string }[] = [
    { t: 'romantic', label: 'Romantic', e: '💖' },
    { t: 'tease', label: 'Tease', e: '😏' },
  ];
  return (
    <div
      role="radiogroup"
      aria-label="Theme"
      className="relative flex p-1 text-sm font-semibold romantic:rounded-full romantic:border romantic:border-white/12 romantic:bg-black/30 romantic:backdrop-blur-xl tease:rounded-[14px] tease:border-[2.5px] tease:border-ink tease:bg-white tease:shadow-[3px_3px_0_var(--ink)]"
    >
      {opts.map((o) => (
        <button
          key={o.t}
          role="radio"
          aria-checked={theme === o.t}
          onClick={(e) => theme !== o.t && setTheme(o.t, { x: e.clientX, y: e.clientY })}
          className={cn('focus-ring relative z-10 flex items-center gap-1.5 px-3 py-1.5 transition-colors cursor-pointer sm:px-4', theme === o.t ? 'text-accent-fg' : 'text-muted hover:text-fg')}
        >
          {theme === o.t && (
            <motion.span
              layoutId="theme-pill"
              className="absolute inset-0 -z-10 romantic:rounded-full romantic:bg-[linear-gradient(135deg,#ff6b9a,#c41d5c)] tease:rounded-[9px] tease:bg-accent"
              transition={{ type: 'spring', stiffness: 400, damping: 32 }}
            />
          )}
          <span>{o.e}</span>
          <span className="hidden sm:inline">{o.label}</span>
        </button>
      ))}
    </div>
  );
}
