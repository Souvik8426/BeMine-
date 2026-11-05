import { useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Button } from './ui/button';
import { vibrate } from '@/lib/fx';
import type { Theme } from '../../shared/types';

/** Sealed-envelope intro. Opens with a flap animation, then calls onOpen. */
export function Envelope({ from, to, theme, onOpen }: { from: string; to: string; theme: Theme; onOpen: () => void }) {
  const [opening, setOpening] = useState(false);
  const reduce = useReducedMotion();
  const open = () => {
    if (opening) return;
    vibrate(20);
    setOpening(true);
    setTimeout(onOpen, reduce ? 0 : 1300);
  };
  const paper = theme === 'romantic' ? '#f9e4ea' : '#ffffff';
  const body = theme === 'romantic' ? 'linear-gradient(160deg,#c2305f,#7d1238)' : '#ff2e88';
  const flap = theme === 'romantic' ? 'linear-gradient(180deg,#d9466f,#a3245a)' : '#ff5fa5';
  const ink = theme === 'tease' ? '2.5px solid #1b1020' : 'none';

  return (
    <motion.div className="flex flex-col items-center text-center" exit={{ opacity: 0, y: -30, filter: 'blur(8px)' }} transition={{ duration: 0.45 }}>
      <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="text-xs font-semibold uppercase tracking-[0.25em] text-muted">
        A message for
      </motion.p>
      <motion.h1
        initial={{ opacity: 0, y: 16, filter: 'blur(8px)' }}
        animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
        transition={{ delay: 0.1, duration: 0.7 }}
        className="mt-2 font-display text-6xl tracking-tight sm:text-7xl romantic:italic tease:font-extrabold"
      >
        <span className="text-gradient">{to}</span>
      </motion.h1>

      <motion.button
        type="button"
        onClick={open}
        aria-label="Open the envelope"
        initial={{ opacity: 0, y: 30, rotate: -3 }}
        animate={opening ? { opacity: 1, y: 40, rotate: 0 } : { opacity: 1, y: [0, -8, 0], rotate: [-3, 2, -3] }}
        transition={
          opening
            ? { duration: 0.6 }
            : { opacity: { duration: 0.6, delay: 0.2 }, y: { duration: 4, repeat: Infinity, ease: 'easeInOut' }, rotate: { duration: 4, repeat: Infinity, ease: 'easeInOut' } }
        }
        className="focus-ring relative mt-14 h-[190px] w-[280px] cursor-pointer rounded-2xl sm:h-[210px] sm:w-[310px]"
        style={{ perspective: 900, filter: theme === 'tease' ? 'drop-shadow(2px 0 0 #1b1020) drop-shadow(-2px 0 0 #1b1020) drop-shadow(0 2px 0 #1b1020) drop-shadow(0 -2px 0 #1b1020) drop-shadow(6px 6px 0 #1b1020)' : 'drop-shadow(0 30px 40px rgb(0 0 0 / .55))' }}
      >
        {/* letter */}
        <motion.div
          className="absolute inset-x-4 top-4 h-[85%] rounded-xl p-5 text-left"
          style={{ background: paper, border: ink, color: '#1b1020' }}
          animate={opening ? { y: -120, transition: { delay: 0.45, duration: 0.7, ease: [0.22, 1, 0.36, 1] } } : { y: 0 }}
        >
          <div className="h-2 w-2/3 rounded bg-black/10" />
          <div className="mt-2 h-2 w-1/2 rounded bg-black/10" />
          <div className="mt-6 text-center text-3xl">💌</div>
        </motion.div>
        {/* envelope body */}
        <div
          className="absolute inset-0 rounded-2xl"
          style={{ background: body, clipPath: 'polygon(0 0, 50% 52%, 100% 0, 100% 100%, 0 100%)' }}
        />
        {/* flap */}
        <motion.div
          className="absolute inset-x-0 top-0 h-[58%] origin-top"
          style={{ background: flap, clipPath: 'polygon(0 0, 100% 0, 50% 100%)', transformStyle: 'preserve-3d', borderRadius: '16px 16px 0 0' }}
          animate={opening ? { rotateX: 180, zIndex: 0 } : { rotateX: 0 }}
          transition={{ duration: 0.5, ease: 'easeInOut' }}
        />
        {/* wax seal */}
        <motion.div
          className="absolute left-1/2 top-[46%] grid size-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full text-2xl"
          style={{ background: theme === 'romantic' ? 'radial-gradient(circle at 35% 30%, #ffd1a8, #c97b4a)' : '#c8ff3d', border: theme === 'tease' ? '2.5px solid #1b1020' : 'none', boxShadow: '0 6px 16px rgb(0 0 0 / .35)' }}
          animate={opening ? { scale: 0, opacity: 0 } : { scale: [1, 1.08, 1] }}
          transition={opening ? { duration: 0.25 } : { duration: 1.6, repeat: Infinity }}
        >
          {theme === 'romantic' ? '❤️' : '😏'}
        </motion.div>
      </motion.button>

      <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }} className="mt-12 text-muted">
        from <span className="font-semibold text-fg">{from}</span>
      </motion.p>
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.65 }} className="mt-6">
        <Button size="lg" shimmer onClick={open} disabled={opening}>
          {opening ? 'Opening…' : 'Open it'}
        </Button>
      </motion.div>
    </motion.div>
  );
}
