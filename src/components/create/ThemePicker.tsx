import { motion } from 'motion/react';
import { Check } from 'lucide-react';
import type { Theme } from '../../../shared/types';
import { PRESETS } from '@/lib/presets';
import { cn } from '@/lib/cn';

export function ThemePicker({ value, onChange }: { value: Theme; onChange: (t: Theme, origin: { x: number; y: number }) => void }) {
  return (
    <div role="radiogroup" aria-label="Theme" className="grid grid-cols-2 gap-3 sm:gap-4">
      {(['romantic', 'tease'] as Theme[]).map((t) => {
        const p = PRESETS[t];
        const active = value === t;
        return (
          <motion.button
            key={t}
            type="button"
            role="radio"
            aria-checked={active}
            whileTap={{ scale: 0.97 }}
            onClick={(e) => onChange(t, { x: e.clientX, y: e.clientY })}
            className={cn(
              'focus-ring group relative overflow-hidden p-4 text-left transition-colors sm:p-5 cursor-pointer',
              'romantic:rounded-[20px] romantic:border romantic:bg-black/20',
              'tease:rounded-[16px] tease:border-[2.5px] tease:border-ink',
              active
                ? 'romantic:border-accent/60 romantic:bg-accent/10 tease:bg-accent-2 tease:shadow-[4px_4px_0_var(--ink)]'
                : 'romantic:border-white/10 romantic:hover:border-white/25 tease:bg-white tease:hover:bg-[#fff0f7]',
            )}
          >
            {/* Mini swatch of the theme itself */}
            <div
              className="mb-4 flex h-20 items-center justify-center rounded-xl text-4xl sm:h-24"
              style={
                t === 'romantic'
                  ? { background: 'radial-gradient(circle at 30% 30%, #d9466f, #4a0d2b 60%, #12050c)', boxShadow: 'inset 0 0 0 1px rgb(255 255 255 / .1)' }
                  : { background: '#fff5e8', backgroundImage: 'radial-gradient(rgb(27 16 32 / .18) 1.2px, transparent 1.3px)', backgroundSize: '12px 12px', border: '2px solid #1b1020' }
              }
            >
              <motion.span animate={active ? { scale: [1, 1.2, 1], rotate: [0, -8, 8, 0] } : { scale: 1 }} transition={{ duration: 0.6 }}>
                {p.emoji}
              </motion.span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className={cn('text-lg font-bold', t === 'romantic' ? 'font-[Instrument_Serif] text-xl font-normal italic' : 'font-[Bricolage_Grotesque] font-extrabold')}>
                {p.label}
              </span>
              <span
                className={cn(
                  'grid size-6 place-items-center rounded-full transition-all',
                  active ? 'scale-100 bg-accent text-white tease:border-2 tease:border-ink' : 'scale-75 opacity-0',
                )}
              >
                <Check className="size-3.5" strokeWidth={3} />
              </span>
            </div>
            <p className="mt-1 text-xs leading-snug text-muted sm:text-sm">{p.tagline}</p>
          </motion.button>
        );
      })}
    </div>
  );
}
