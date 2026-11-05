import { memo, useMemo } from 'react';
import { MeshGradient } from '@paper-design/shaders-react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { useTheme } from '@/lib/theme';
import { cn } from '@/lib/cn';

/** Full-screen animated background that matches the active theme. */
export const Background = memo(function Background() {
  const { theme } = useTheme();
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <AnimatePresence initial={false}>
        {theme === 'romantic' ? (
          <motion.div key="r" className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.6 }}>
            <RomanticBg />
          </motion.div>
        ) : (
          <motion.div key="t" className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.6 }}>
            <TeaseBg />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
});

function RomanticBg() {
  const reduce = useReducedMotion();
  return (
    <div className="grain absolute inset-0 bg-[#12050c]">
      <MeshGradient
        className="absolute inset-0 h-full w-full"
        colors={['#1a0611', '#6e1239', '#b8285a', '#2e0a1f', '#ee5f8c']}
        distortion={0.85}
        swirl={0.35}
        speed={reduce ? 0 : 0.18}
      />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgb(18_5_12/0.15)_0%,rgb(18_5_12/0.55)_60%,rgb(18_5_12/0.8)_100%)]" />
      <FloatingHearts />
    </div>
  );
}

function FloatingHearts() {
  const hearts = useMemo(
    () =>
      Array.from({ length: 16 }, (_, i) => ({
        left: `${(i * 61) % 100}%`,
        size: 10 + ((i * 7) % 18),
        d: `${14 + ((i * 5) % 14)}s`,
        delay: `${-((i * 3.7) % 20)}s`,
        dx: `${((i % 5) - 2) * 30}px`,
        o: 0.18 + ((i * 13) % 30) / 100,
      })),
    [],
  );
  return (
    <>
      {hearts.map((h, i) => (
        <svg
          key={i}
          viewBox="0 0 24 24"
          className="float-heart text-[#ff7aa2]"
          style={{ left: h.left, width: h.size, height: h.size, ['--d' as string]: h.d, ['--delay' as string]: h.delay, ['--dx' as string]: h.dx, ['--o' as string]: h.o }}
        >
          <path fill="currentColor" d="M12 21s-7.5-4.6-10-9.3C.4 8.4 2.3 4 6.4 4c2.3 0 4 1.3 5.6 3.3C13.6 5.3 15.3 4 17.6 4c4.1 0 6 4.4 4.4 7.7C19.5 16.4 12 21 12 21Z" />
        </svg>
      ))}
    </>
  );
}

/**
 * Hand-placed stickers that hug the edges of the screen, so they frame the content
 * instead of sitting on top of it. `m: false` = hidden on phones (not enough room).
 */
const STICKERS: { e: string; left: string; top: string; rot: number; size: number; m?: boolean }[] = [
  // left edge
  { e: '💑', left: '3%', top: '9%', rot: -12, size: 44, m: false },
  { e: '😏', left: '11%', top: '24%', rot: 10, size: 34, m: false },
  { e: '👩‍❤️‍👨', left: '2%', top: '40%', rot: 8, size: 40, m: false },
  { e: '💅', left: '9%', top: '57%', rot: -14, size: 32, m: false },
  { e: '👫', left: '3%', top: '74%', rot: 12, size: 42 },
  { e: '🙄', left: '12%', top: '90%', rot: -8, size: 32, m: false },
  // right edge
  { e: '💏', left: '92%', top: '12%', rot: 12, size: 44, m: false },
  { e: '👀', left: '84%', top: '27%', rot: -10, size: 34, m: false },
  { e: '🧑‍🤝‍🧑', left: '93%', top: '44%', rot: -6, size: 40, m: false },
  { e: '🔥', left: '86%', top: '60%', rot: 14, size: 32, m: false },
  { e: '👩‍❤️‍💋‍👨', left: '92%', top: '77%', rot: -12, size: 42 },
  { e: '🫣', left: '83%', top: '92%', rot: 8, size: 32, m: false },
  // a few soft accents along the top and bottom
  { e: '💘', left: '28%', top: '5%', rot: -8, size: 28, m: false },
  { e: '✨', left: '70%', top: '4%', rot: 10, size: 26, m: false },
  { e: '😘', left: '30%', top: '95%', rot: 10, size: 28, m: false },
  { e: '🤭', left: '68%', top: '94%', rot: -10, size: 28, m: false },
];

function TeaseBg() {
  const reduce = useReducedMotion();
  return (
    <div className="tease-dots absolute inset-0">
      <div className="absolute -left-32 -top-32 size-[28rem] rounded-full bg-[#ff2e88]/15 blur-3xl" />
      <div className="absolute -bottom-40 -right-24 size-[30rem] rounded-full bg-[#c8ff3d]/30 blur-3xl" />
      {STICKERS.map((it, i) => (
        <motion.span
          key={i}
          className={cn('absolute -translate-x-1/2 -translate-y-1/2 select-none opacity-60', it.m === false && 'hidden md:block')}
          style={{ left: it.left, top: it.top, fontSize: it.size }}
          initial={{ rotate: it.rot }}
          animate={reduce ? undefined : { y: [0, -12, 0], rotate: [it.rot, it.rot + 8, it.rot] }}
          transition={{ duration: 5 + (i % 4), repeat: Infinity, ease: 'easeInOut', delay: (i % 5) * 0.4 }}
        >
          {it.e}
        </motion.span>
      ))}
    </div>
  );
}
