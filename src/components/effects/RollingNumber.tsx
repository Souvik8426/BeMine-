import { AnimatePresence, motion } from 'motion/react';

/** Odometer-style number: each digit slides when it changes. */
export function RollingNumber({ value, pad = 2, className }: { value: number; pad?: number; className?: string }) {
  const digits = String(value).padStart(pad, '0').split('');
  return (
    <span className={className} style={{ display: 'inline-flex', verticalAlign: 'bottom', fontVariantNumeric: 'tabular-nums' }}>
      {digits.map((d, i) => (
        <span key={i} className="relative inline-block overflow-hidden" style={{ width: '0.62em', height: '1.15em' }}>
          <AnimatePresence initial={false} mode="popLayout">
            <motion.span
              key={d}
              className="absolute inset-0 flex items-center justify-center"
              initial={{ y: '-100%', opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: '100%', opacity: 0 }}
              transition={{ type: 'spring', stiffness: 260, damping: 26 }}
            >
              {d}
            </motion.span>
          </AnimatePresence>
        </span>
      ))}
    </span>
  );
}
