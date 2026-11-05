import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Dialog } from 'radix-ui';
import { motion } from 'motion/react';
import { Check, Loader2, Search, Sparkles, Wand2, X } from 'lucide-react';
import type { Gif, Mood, Theme } from '../../../shared/types';
import { useGifSearch, fallbackGif } from '@/lib/gifStore';
import { FallbackArt } from '@/components/GifView';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/cn';

/** Quick search ideas per theme. The auto-matched term is always offered first. */
const CHIPS: Record<Theme, string[]> = {
  romantic: ['love', 'hearts', 'kiss', 'hug', 'blushing', 'puppy eyes', 'heartbroken', 'begging', 'proposal', 'cute couple', 'happy dance', 'forever'],
  tease: ['smirk', 'side eye', 'wink', 'eye roll', 'dramatic', 'shocked', 'sassy', 'crying', 'begging', 'evil laugh', 'victory dance', 'flirty'],
};

const MOODS: { mood: Mood; label: string }[] = [
  { mood: 'ask', label: 'Love letter' },
  { mood: 'unsure', label: 'Suspicious' },
  { mood: 'pleading', label: 'Puppy eyes' },
  { mood: 'dramatic', label: 'Crying' },
  { mood: 'begging', label: 'Begging' },
  { mood: 'celebrate', label: 'Party' },
];

export interface GifPickerProps {
  /** e.g. "After No #2" — shown in the header. */
  label: string;
  theme: Theme;
  mood: Mood;
  /** The auto-matched search term for this line. */
  auto: string;
  /** The creator's own term, if they set one. */
  custom: string | null;
  /** The GIF currently shown for this line. */
  current: Gif;
  /** Pick a GIF. `query` is null when it came from the auto term. */
  onPick: (gif: Gif, query: string | null) => void;
  /** Go back to fully automatic matching. */
  onAuto: () => void;
  children: ReactNode;
}

const same = (a: Gif, b: Gif) => (a.source === 'giphy' ? a.url === b.url : b.source === 'fallback' && a.mood === b.mood);

export function GifPicker({ label, theme, mood, auto, custom, current, onPick, onAuto, children }: GifPickerProps) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState(custom ?? auto);
  const inputRef = useRef<HTMLInputElement>(null);
  const { loading, gifs, configured } = useGifSearch(open ? q : '', mood);

  // Each time it opens, start from whatever this line is using right now.
  useEffect(() => {
    if (open) setQ(custom ?? auto);
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  const pick = (g: Gif) => {
    const term = q.trim();
    onPick(g, !term || term === auto ? null : term);
    setOpen(false);
  };

  const chips = [auto, ...CHIPS[theme].filter((c) => c !== auto)];
  const showBuiltIn = !loading && (!configured || gifs.length === 0);

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger asChild>{children}</Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-black/55 backdrop-blur-sm data-[state=open]:animate-[fade-in_.2s_ease-out]" />
        <Dialog.Content
          onOpenAutoFocus={(e) => {
            e.preventDefault();
            inputRef.current?.focus({ preventScroll: true });
          }}
          className={cn(
            'fixed inset-x-0 bottom-0 z-50 flex max-h-[88dvh] flex-col bg-bg outline-none',
            'sm:inset-auto sm:left-1/2 sm:top-1/2 sm:max-h-[82dvh] sm:w-[min(92vw,720px)] sm:-translate-x-1/2 sm:-translate-y-1/2',
            'rounded-t-[28px] sm:rounded-[28px]',
            'romantic:border romantic:border-white/10 romantic:bg-[#1c0812]/95 romantic:shadow-[0_40px_120px_-20px_rgb(0_0_0/0.9)] romantic:backdrop-blur-2xl',
            'tease:border-[2.5px] tease:border-ink tease:shadow-[8px_8px_0_var(--ink)]',
          )}
        >
          {/* Header */}
          <div className="flex items-start justify-between gap-4 px-5 pt-5 sm:px-7 sm:pt-6">
            <div>
              <Dialog.Title className="font-display text-2xl tracking-tight romantic:italic tease:font-extrabold sm:text-3xl">Choose a GIF</Dialog.Title>
              <Dialog.Description className="mt-0.5 text-sm text-muted">
                {label} · search anything, then tap the one you want
              </Dialog.Description>
            </div>
            <Dialog.Close asChild>
              <Button variant="ghost" size="icon" aria-label="Close">
                <X />
              </Button>
            </Dialog.Close>
          </div>

          {/* Search */}
          <div className="px-5 pt-4 sm:px-7">
            <div className="relative">
              <Search className="pointer-events-none absolute left-4 top-1/2 z-10 size-4 -translate-y-1/2 text-muted" />
              <input
                ref={inputRef}
                value={q}
                maxLength={80}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Try “puppy eyes”, “shrek”, “happy dance”…"
                className="field !pl-11 !pr-10"
                aria-label="Search GIFs"
              />
              {loading && <Loader2 className="absolute right-4 top-1/2 z-10 size-4 -translate-y-1/2 animate-spin text-muted" />}
            </div>
            <div className="scrollbar-none -mx-5 mt-3 flex gap-2 overflow-x-auto px-5 pb-1 sm:-mx-7 sm:px-7">
              {chips.map((c, i) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setQ(c)}
                  className={cn(
                    'focus-ring inline-flex shrink-0 cursor-pointer items-center gap-1.5 px-3 py-1.5 text-xs font-semibold transition',
                    'romantic:rounded-full romantic:border tease:rounded-full tease:border-2 tease:border-ink',
                    q.trim() === c
                      ? 'romantic:border-accent/60 romantic:bg-accent/20 romantic:text-fg tease:bg-accent tease:text-white'
                      : 'romantic:border-white/12 romantic:bg-white/[0.05] romantic:text-muted romantic:hover:text-fg tease:bg-white tease:hover:bg-accent-2',
                  )}
                >
                  {i === 0 && <Wand2 className="size-3.5" />}
                  {i === 0 ? `Auto: ${c}` : c}
                </button>
              ))}
            </div>
          </div>

          {/* Results */}
          <div className="mt-4 min-h-[240px] flex-1 overflow-y-auto px-5 pb-5 sm:px-7">
            {loading && gifs.length === 0 ? (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {Array.from({ length: 6 }, (_, i) => (
                  <div key={i} className="aspect-[4/3] animate-pulse rounded-2xl romantic:bg-white/[0.06] tease:bg-black/[0.06]" />
                ))}
              </div>
            ) : showBuiltIn ? (
              <div>
                <p className="mb-3 text-sm text-muted">
                  {!configured
                    ? 'GIF search isn’t switched on yet (the site needs a GIPHY API key). Pick one of the built-in animations instead:'
                    : `No GIFs found for “${q.trim()}”. Try another word, or pick a built-in animation:`}
                </p>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {MOODS.map((m) => {
                    const g = fallbackGif(m.mood);
                    return (
                      <Tile key={m.mood} selected={same(current, g)} onClick={() => pick(g)} caption={m.label}>
                        <div className="absolute inset-0 [&_.text-7xl]:text-5xl [&_.text-7xl]:sm:text-6xl">
                          <FallbackArt mood={m.mood} />
                        </div>
                      </Tile>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {gifs.map((g, i) => (
                  <motion.div key={g.url} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(i, 12) * 0.025 }}>
                    <Tile selected={same(current, g)} onClick={() => pick(g)} caption={g.title}>
                      <img src={g.url} alt={g.title || 'GIF'} loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
                    </Tile>
                  </motion.div>
                ))}
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="flex items-center justify-between gap-3 border-t px-5 py-3.5 text-xs text-muted romantic:border-white/[0.07] tease:border-ink/15 sm:px-7">
            <span>Powered by GIPHY</span>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                onAuto();
                setOpen(false);
              }}
            >
              <Sparkles /> <span className="sm:hidden">Auto-pick</span>
              <span className="hidden sm:inline">Let BeMine pick automatically</span>
            </Button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function Tile({ selected, onClick, caption, children }: { selected: boolean; onClick: () => void; caption?: string; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={caption}
      aria-pressed={selected}
      className={cn(
        'focus-ring group relative block aspect-[4/3] w-full cursor-pointer overflow-hidden transition',
        'romantic:rounded-2xl romantic:ring-1 romantic:ring-white/10 romantic:hover:ring-2 romantic:hover:ring-accent/70',
        'tease:rounded-[14px] tease:border-2 tease:border-ink tease:hover:-translate-y-0.5 tease:hover:shadow-[3px_3px_0_var(--ink)]',
        selected && 'romantic:ring-2 romantic:ring-accent tease:shadow-[3px_3px_0_var(--accent)]',
      )}
    >
      <div className="absolute inset-0 romantic:bg-white/[0.04] tease:bg-black/[0.04]" />
      {children}
      {caption && (
        <span className="absolute inset-x-0 bottom-0 truncate bg-gradient-to-t from-black/70 to-transparent px-2.5 pb-1.5 pt-5 text-left text-[11px] font-medium text-white opacity-0 transition-opacity group-hover:opacity-100">
          {caption}
        </span>
      )}
      {selected && (
        <span className="absolute right-2 top-2 grid size-6 place-items-center rounded-full bg-accent text-white shadow-lg">
          <Check className="size-3.5" strokeWidth={3} />
        </span>
      )}
    </button>
  );
}
