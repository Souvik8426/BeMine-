import type { ReactNode } from 'react';
import { motion } from 'motion/react';

export function Section({ n, title, sub, children, aside }: { n: number; title: string; sub?: string; children: ReactNode; aside?: ReactNode }) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.25 + n * 0.07, ease: [0.22, 1, 0.36, 1] }}
      className="surface p-5 sm:p-7"
    >
      <header className="mb-5 flex items-start justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <span className="mt-0.5 grid size-8 shrink-0 place-items-center text-sm font-bold tabular-nums romantic:rounded-full romantic:bg-white/[0.08] romantic:text-accent-2 romantic:ring-1 romantic:ring-white/10 tease:rounded-[10px] tease:border-2 tease:border-ink tease:bg-accent-2 tease:text-ink">
            {n}
          </span>
          <div>
            <h3 className="font-display text-2xl leading-tight tracking-tight romantic:font-normal tease:font-bold sm:text-[1.7rem]">{title}</h3>
            {sub && <p className="mt-1 text-sm text-muted">{sub}</p>}
          </div>
        </div>
        {aside}
      </header>
      {children}
    </motion.section>
  );
}
