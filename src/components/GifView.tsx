import { useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import type { Gif, Mood } from '../../shared/types';
import { cn } from '@/lib/cn';
import { useTheme } from '@/lib/theme';

/** Renders a GIPHY gif (mp4 preferred) or built-in animated art for the mood. */
export function GifView({ gif, className, loading }: { gif: Gif | null; className?: string; loading?: boolean }) {
  const key = gif ? (gif.source === 'giphy' ? gif.url : `fb-${gif.mood}`) : 'none';
  return (
    <div
      className={cn(
        'relative isolate aspect-[4/3] w-full overflow-hidden',
        'romantic:rounded-[22px] romantic:ring-1 romantic:ring-white/10 romantic:shadow-[0_20px_60px_-20px_rgb(0_0_0/0.8)]',
        'tease:rounded-[18px] tease:border-[2.5px] tease:border-ink',
        className,
      )}
    >
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.div
          key={key}
          className="absolute inset-0"
          initial={{ opacity: 0, scale: 1.06 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.97 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        >
          {gif?.source === 'giphy' ? <GiphyMedia gif={gif} /> : <FallbackArt mood={gif?.mood ?? 'ask'} />}
        </motion.div>
      </AnimatePresence>
      {loading && <div className="absolute inset-0 animate-pulse bg-white/10" />}
      {gif?.source === 'giphy' && (
        <span className="absolute bottom-2 right-2 rounded-md bg-black/55 px-1.5 py-0.5 text-[10px] font-semibold tracking-wide text-white/90 backdrop-blur">
          via GIPHY
        </span>
      )}
    </div>
  );
}

function GiphyMedia({ gif }: { gif: Gif }) {
  const [ready, setReady] = useState(false);
  const cls = cn('absolute inset-0 h-full w-full object-cover transition-opacity duration-300', ready ? 'opacity-100' : 'opacity-0');
  return (
    <>
      <div className="absolute inset-0 bg-[linear-gradient(110deg,transparent_30%,rgb(255_255_255/0.08)_50%,transparent_70%)] bg-[length:200%_100%] [animation:shimmer-slide_1.5s_infinite]" />
      {gif.mp4 ? (
        <video className={cls} src={gif.mp4} poster={gif.url} autoPlay loop muted playsInline onLoadedData={() => setReady(true)} aria-label={gif.title || 'GIF'} />
      ) : (
        <img className={cls} src={gif.url} alt={gif.title || 'GIF'} onLoad={() => setReady(true)} />
      )}
    </>
  );
}

const ART: Record<Mood, { main: string; orbit: string[]; romantic: string[]; tease: string[] }> = {
  ask: { main: '💌', orbit: ['💗', '✨', '💕'], romantic: ['#5a1232', '#a3245a', '#f7a3b9'], tease: ['#ffd6ea', '#ffb3d6', '#c8ff3d'] },
  unsure: { main: '🤨', orbit: ['❓', '👀', '❔'], romantic: ['#3b0f2c', '#7a1d52', '#d46a95'], tease: ['#e9ffd0', '#c8ff3d', '#ffe08a'] },
  pleading: { main: '🥺', orbit: ['🙏', '💞', '🫶'], romantic: ['#2d0b24', '#6b1a4a', '#ff8fb1'], tease: ['#ffe0f0', '#ff9fcf', '#b8a6ff'] },
  dramatic: { main: '😭', orbit: ['💧', '💔', '💧'], romantic: ['#1d0a24', '#4c1a5e', '#9b6bd6'], tease: ['#d6e8ff', '#9fc4ff', '#ff9fcf'] },
  begging: { main: '🙏', orbit: ['🥺', '🌹', '🥹'], romantic: ['#300817', '#8f1d4c', '#f7c9a6'], tease: ['#fff1c2', '#ffd23d', '#ff7ab8'] },
  celebrate: { main: '🥳', orbit: ['💖', '🎉', '💍', '✨'], romantic: ['#6b1236', '#e8336f', '#f7c9a6'], tease: ['#c8ff3d', '#7cf5c5', '#ff7ab8'] },
};

/** Built-in animated art so the experience never has an empty hole (no API key / offline). */
export function FallbackArt({ mood }: { mood: Mood }) {
  const reduce = useReducedMotion();
  const { theme } = useTheme();
  const a = ART[mood];
  const [c1, c2, c3] = a[theme];
  return (
    <div className="absolute inset-0 grid place-items-center" style={{ background: `linear-gradient(135deg, ${c1}, ${c2} 55%, ${c3})` }}>
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,rgb(255_255_255/0.35),transparent_60%)]" />
      {a.orbit.map((e, i) => {
        const angle = (i / a.orbit.length) * Math.PI * 2;
        return (
          <motion.span
            key={i}
            className="absolute text-2xl sm:text-3xl"
            style={{ left: `${50 + Math.cos(angle) * 30}%`, top: `${48 + Math.sin(angle) * 30}%` }}
            animate={reduce ? undefined : { y: [0, -10, 0], rotate: [0, i % 2 ? 12 : -12, 0], scale: [1, 1.15, 1] }}
            transition={{ duration: 2.2 + i * 0.3, repeat: Infinity, ease: 'easeInOut', delay: i * 0.2 }}
          >
            {e}
          </motion.span>
        );
      })}
      <motion.span
        className="relative text-7xl drop-shadow-[0_10px_20px_rgb(0_0_0/0.25)] sm:text-8xl"
        animate={
          reduce
            ? undefined
            : mood === 'dramatic'
              ? { rotate: [-4, 4, -4], y: [0, 2, 0] }
              : mood === 'celebrate'
                ? { y: [0, -16, 0], rotate: [0, -8, 8, 0] }
                : { scale: [1, 1.08, 1], y: [0, -6, 0] }
        }
        transition={{ duration: mood === 'dramatic' ? 0.5 : 1.8, repeat: Infinity, ease: 'easeInOut' }}
      >
        {a.main}
      </motion.span>
    </div>
  );
}
