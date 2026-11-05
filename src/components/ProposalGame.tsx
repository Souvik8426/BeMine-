import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { AnimatePresence, motion, useAnimationControls } from 'motion/react';
import { Heart } from 'lucide-react';
import type { Gif, Step, Theme } from '../../shared/types';
import { GifView } from './GifView';
import { PRESETS } from '@/lib/presets';
import { celebrate, vibrate } from '@/lib/fx';
import { cn } from '@/lib/cn';

export interface GameData {
  theme: Theme;
  from: string;
  to: string;
  question: Step;
  noSteps: Step[];
  yesMessage: string;
  yesGif: Gif | null;
}

interface Props {
  data: GameData;
  /** Smaller type for the phone-mockup preview. */
  compact?: boolean;
  /** Show gif loading shimmer (preview only). */
  loadingGifs?: boolean;
  onYes?: (noCount: number) => void;
  /** Extra content under the yes message (share/reply buttons). */
  yesActions?: ReactNode;
}

/** How many dodges before the No button gives up and becomes a second Yes. */
const DODGES_BEFORE_TRAP = 3;

export function ProposalGame({ data, compact, loadingGifs, onYes, yesActions }: Props) {
  const { theme, noSteps } = data;
  const preset = PRESETS[theme];
  const rootRef = useRef<HTMLDivElement>(null);
  const yesRef = useRef<HTMLButtonElement>(null);
  const noRef = useRef<HTMLButtonElement>(null);
  const shake = useAnimationControls();
  const lastFlee = useRef(0);

  const [noCount, setNoCount] = useState(0);
  const [dodges, setDodges] = useState(0);
  const [noPos, setNoPos] = useState<{ x: number; y: number } | null>(null);
  const [saidYes, setSaidYes] = useState(false);

  const stepIndex = Math.min(noCount, noSteps.length);
  const step = stepIndex === 0 ? data.question : noSteps[stepIndex - 1];
  const runaway = noCount >= noSteps.length;
  const trapped = dodges >= DODGES_BEFORE_TRAP;
  const yesScale = 1 + Math.min(noCount, 6) * (compact ? 0.07 : 0.1);

  // Reset when the content changes (live preview while editing).
  const signature = `${theme}|${data.question.text}|${noSteps.length}`;
  useEffect(() => {
    setNoCount(0);
    setDodges(0);
    setNoPos(null);
    setSaidYes(false);
  }, [signature]);

  const flee = useCallback(
    (pointer?: { x: number; y: number }) => {
      const root = rootRef.current;
      const btn = noRef.current;
      if (!root || !btn) return;
      // One dodge per approach: ignore the burst of pointer events fired while it glides away.
      const now = performance.now();
      if (now - lastFlee.current < 450) return;
      lastFlee.current = now;
      const r = root.getBoundingClientRect();
      const b = btn.getBoundingClientRect();
      const y = yesRef.current?.getBoundingClientRect();
      const yesC = y ? { x: y.left - r.left + y.width / 2, y: y.top - r.top + y.height / 2 } : null;
      const p = pointer ? { x: pointer.x - r.left, y: pointer.y - r.top } : { x: b.left - r.left, y: b.top - r.top };
      const pad = 10;
      let best = { x: pad, y: pad };
      let bestScore = -1;
      for (let i = 0; i < 24; i++) {
        const cand = {
          x: pad + Math.random() * Math.max(1, r.width - b.width - pad * 2),
          y: pad + Math.random() * Math.max(1, r.height - b.height - pad * 2),
        };
        const c = { x: cand.x + b.width / 2, y: cand.y + b.height / 2 };
        const dP = Math.hypot(c.x - p.x, c.y - p.y);
        const dY = yesC ? Math.hypot(c.x - yesC.x, c.y - yesC.y) : 999;
        const score = Math.min(dP, dY * 1.4);
        if (score > bestScore) {
          bestScore = score;
          best = cand;
        }
      }
      // First flee: pin the button where it currently is, then jump on the next frame so it glides away.
      if (!noPos) {
        setNoPos({ x: b.left - r.left, y: b.top - r.top });
        requestAnimationFrame(() => setNoPos(best));
      } else setNoPos(best);
      setDodges((d) => d + 1);
      setNoCount((n) => n + 1);
      vibrate(15);
    },
    [noPos],
  );

  const handleNo = (e: React.MouseEvent) => {
    if (trapped) return handleYes();
    if (runaway) return flee({ x: e.clientX, y: e.clientY });
    setNoCount((n) => n + 1);
    vibrate(30);
    void shake.start(
      theme === 'tease'
        ? { x: [0, -12, 12, -8, 8, -3, 0], rotate: [0, -1.5, 1.5, -1, 1, 0], transition: { duration: 0.45 } }
        : { scale: [1, 0.985, 1], transition: { duration: 0.35 } },
    );
  };

  const handleYes = () => {
    if (saidYes) return;
    setSaidYes(true);
    vibrate([40, 40, 90]);
    if (!compact) celebrate(theme);
    onYes?.(noCount);
  };

  const titleCls = cn(
    'font-display text-balance leading-[1.08] tracking-tight',
    'romantic:font-normal tease:font-extrabold',
    compact ? 'text-[1.55rem]' : 'text-[1.8rem] sm:text-[2.6rem]',
  );

  return (
    <motion.div ref={rootRef} animate={shake} className={cn('relative w-full', compact ? 'min-h-[420px]' : 'min-h-[480px] sm:min-h-[560px]')}>
      <AnimatePresence mode="wait" initial={false}>
        {!saidYes ? (
          <motion.div key="ask" className="flex flex-col items-center text-center" exit={{ opacity: 0, scale: 0.96, filter: 'blur(6px)' }} transition={{ duration: 0.3 }}>
            <p className={cn('mb-4 font-medium uppercase tracking-[0.2em] text-muted', compact ? 'text-[10px]' : 'text-xs')}>
              For <span className="text-fg">{data.to || 'you'}</span>
            </p>

            <GifView gif={step.gif} loading={loadingGifs} className={compact ? 'max-w-[260px]' : 'max-w-[300px] sm:max-w-[380px]'} />

            <div className={cn('relative flex w-full items-center justify-center', compact ? 'mt-5 min-h-[84px]' : 'mt-6 min-h-[96px] sm:mt-8 sm:min-h-[120px]')}>
              <AnimatePresence mode="wait" initial={false}>
                <motion.h2
                  key={stepIndex}
                  className={titleCls}
                  initial={{ opacity: 0, y: 14, filter: 'blur(8px)' }}
                  animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                  exit={{ opacity: 0, y: -10, filter: 'blur(8px)' }}
                  transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                >
                  {step.text}
                </motion.h2>
              </AnimatePresence>
            </div>

            {/* Buttons — intentionally not `relative`, so the runaway No is positioned against the whole game area */}
            <div className={cn('flex w-full items-center justify-center', compact ? 'mt-6 h-24 gap-6' : 'mt-6 h-28 gap-6 sm:mt-10 sm:h-36 sm:gap-10')}>
              <motion.button
                ref={yesRef}
                type="button"
                onClick={handleYes}
                animate={{ scale: yesScale }}
                whileHover={{ scale: yesScale * 1.05 }}
                whileTap={{ scale: yesScale * 0.95 }}
                transition={{ type: 'spring', stiffness: 380, damping: 18 }}
                className={cn(
                  'focus-ring relative z-10 inline-flex items-center gap-2 overflow-hidden font-bold text-accent-fg cursor-pointer',
                  compact ? 'h-11 px-6 text-sm' : 'h-12 px-7 text-base sm:h-14 sm:px-9 sm:text-lg',
                  'romantic:shimmer romantic:rounded-full romantic:bg-[linear-gradient(135deg,#ff6b9a,#e8336f_55%,#c41d5c)] romantic:shadow-[0_10px_40px_-6px_rgb(255_79_135/0.75),inset_0_1px_0_rgb(255_255_255/0.35)]',
                  'tease:rounded-[14px] tease:border-[2.5px] tease:border-ink tease:bg-accent tease:shadow-[4px_4px_0_var(--ink)]',
                )}
              >
                <Heart className="size-[1.1em] fill-current" />
                {preset.yesLabel}
              </motion.button>

              <motion.button
                ref={noRef}
                type="button"
                onClick={handleNo}
                onPointerEnter={(e) => {
                  if (runaway && !trapped && e.pointerType === 'mouse') flee({ x: e.clientX, y: e.clientY });
                }}
                onPointerMove={(e) => {
                  if (runaway && !trapped && e.pointerType === 'mouse') flee({ x: e.clientX, y: e.clientY });
                }}
                onPointerDown={(e) => {
                  if (runaway && !trapped && e.pointerType !== 'mouse') {
                    e.preventDefault();
                    flee({ x: e.clientX, y: e.clientY });
                  }
                }}
                style={noPos ? { position: 'absolute', left: 0, top: 0 } : undefined}
                animate={
                  noPos
                    ? { x: noPos.x, y: noPos.y, scale: trapped ? 1 : 0.9, rotate: theme === 'tease' ? (dodges % 2 ? 8 : -8) : 0 }
                    : { x: 0, y: 0, scale: Math.max(0.78, 1 - noCount * 0.04) }
                }
                transition={{ type: 'spring', stiffness: 520, damping: 30, mass: 0.6 }}
                className={cn(
                  'focus-ring z-20 inline-flex touch-none items-center gap-2 font-semibold cursor-pointer',
                  compact ? 'h-11 px-6 text-sm' : 'h-12 px-6 text-base sm:h-14 sm:px-8 sm:text-lg',
                  trapped
                    ? 'text-accent-fg romantic:rounded-full romantic:bg-[linear-gradient(135deg,#ff6b9a,#c41d5c)] tease:rounded-[14px] tease:border-[2.5px] tease:border-ink tease:bg-accent tease:shadow-[4px_4px_0_var(--ink)]'
                    : 'romantic:rounded-full romantic:border romantic:border-white/15 romantic:bg-white/[0.06] romantic:text-fg/85 romantic:backdrop-blur-md tease:rounded-[14px] tease:border-[2.5px] tease:border-ink tease:bg-white tease:text-ink tease:shadow-[3px_3px_0_var(--ink)]',
                )}
              >
                {trapped ? (
                  <>
                    <Heart className="size-[1.1em] fill-current" /> {preset.yesLabel}
                  </>
                ) : (
                  preset.noLabel
                )}
              </motion.button>
            </div>

            <div className={cn('h-6', compact ? 'mt-2' : 'mt-4')}>
              <AnimatePresence>
                {trapped && (
                  <motion.p initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className={cn('text-muted', compact ? 'text-xs' : 'text-sm')}>
                    {theme === 'tease' ? 'Plot twist: both buttons say yes now 😌' : 'Looks like there is only one answer left 💗'}
                  </motion.p>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="yes"
            className="flex flex-col items-center text-center"
            initial={{ opacity: 0, scale: 0.92, filter: 'blur(10px)' }}
            animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          >
            <GifView gif={data.yesGif} className={compact ? 'max-w-[260px]' : 'max-w-[380px]'} />
            <motion.h2
              className={cn(titleCls, 'mt-8')}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              {theme === 'tease' ? (
                <>
                  Knew it. <span className="text-gradient">Obviously.</span>
                </>
              ) : (
                <>
                  <span className="italic">Yes</span> <span className="text-gradient">forever</span> 💖
                </>
              )}
            </motion.h2>
            <motion.div
              className={cn('surface-inset mt-6 w-full text-left', compact ? 'p-4' : 'p-6')}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.35 }}
            >
              <p className={cn('whitespace-pre-line leading-relaxed text-fg/90', compact ? 'text-sm' : 'text-lg')}>{data.yesMessage}</p>
              <p className={cn('mt-3 font-display text-muted romantic:italic', compact ? 'text-base' : 'text-xl')}>— {data.from || 'me'}</p>
            </motion.div>
            {noCount > 0 && (
              <motion.p className={cn('mt-4 text-muted', compact ? 'text-xs' : 'text-sm')} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }}>
                (only took {noCount} {noCount === 1 ? 'No' : 'No’s'} {theme === 'tease' ? '🙄' : '🥹'})
              </motion.p>
            )}
            {yesActions && (
              <motion.div className="mt-8 w-full" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7 }}>
                {yesActions}
              </motion.div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
