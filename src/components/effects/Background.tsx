import { memo, useMemo } from 'react';
import { MeshGradient } from '@paper-design/shaders-react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { useTheme } from '@/lib/theme';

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

const STICKERS = ['😏', '💅', '👀', '🫣', '💘', '🙄', '😘', '🔥', '🤭', '✨'];

function TeaseBg() {
  const reduce = useReducedMotion();
  const items = useMemo(
    () =>
      STICKERS.map((s, i) => ({
        s,
        left: `${(i * 37 + 6) % 94}%`,
        top: `${(i * 53 + 10) % 88}%`,
        rot: ((i * 29) % 40) - 20,
        dur: 5 + (i % 4),
      })),
    [],
  );
  return (
    <div className="tease-dots absolute inset-0">
      <div className="absolute -left-32 -top-32 size-[28rem] rounded-full bg-[#ff2e88]/15 blur-3xl" />
      <div className="absolute -bottom-40 -right-24 size-[30rem] rounded-full bg-[#c8ff3d]/30 blur-3xl" />
      {items.map((it, i) => (
        <motion.span
          key={i}
          className="absolute select-none text-3xl opacity-70 sm:text-4xl"
          style={{ left: it.left, top: it.top }}
          initial={{ rotate: it.rot }}
          animate={reduce ? undefined : { y: [0, -14, 0], rotate: [it.rot, it.rot + 8, it.rot] }}
          transition={{ duration: it.dur, repeat: Infinity, ease: 'easeInOut' }}
        >
          {it.s}
        </motion.span>
      ))}
    </div>
  );
}
