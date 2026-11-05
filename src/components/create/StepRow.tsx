import { Reorder, motion, useDragControls } from 'motion/react';
import { Check, Dice5, GripVertical, Search, Shuffle, Trash2 } from 'lucide-react';
import { GifPicker, type GifPickerProps } from './GifPicker';
import type { Gif } from '../../../shared/types';
import type { DraftStep } from '@/lib/draft';
import { Textarea } from '@/components/ui/field';
import { Button } from '@/components/ui/button';
import { Tooltip } from '@/components/ui/tooltip';
import { GifView } from '@/components/GifView';
import { LIMITS } from '../../../shared/types';
import { cn } from '@/lib/cn';

interface ActionsProps {
  gif: Gif;
  gifCount: number;
  loading: boolean;
  onShuffle: () => void;
  onIdea: () => void;
  /** Everything the GIF picker needs for this line. */
  picker: Omit<GifPickerProps, 'children' | 'current'>;
  /** True when the creator hand-picked this GIF. */
  pinned: boolean;
}

/** GIF thumbnail (click → picker), quick shuffle, and the 🎲 idea button. */
export function StepTools({ gif, gifCount, loading, onShuffle, onIdea, picker, pinned }: ActionsProps) {
  return (
    <div className="flex items-center gap-1.5">
      <GifPicker {...picker} current={gif}>
        <button type="button" aria-label="Choose GIF" className="focus-ring group relative w-[84px] shrink-0 cursor-pointer rounded-xl">
          <GifView gif={gif} loading={loading && !pinned} className="!rounded-xl [&_span]:hidden [&_.text-7xl]:text-3xl [&_.text-7xl]:sm:text-3xl" />
          <span className="absolute inset-0 grid place-items-center rounded-xl bg-black/50 text-[11px] font-semibold text-white opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
            <span className="flex items-center gap-1">
              <Search className="size-3.5" /> Choose
            </span>
          </span>
          {(pinned || picker.custom) && (
            <span className="absolute -right-1.5 -top-1.5 grid size-5 place-items-center rounded-full bg-accent text-white shadow tease:border-2 tease:border-ink" title="Chosen by you">
              <Check className="size-3" strokeWidth={3} />
            </span>
          )}
        </button>
      </GifPicker>
      <div className="flex flex-col">
        <Tooltip content={pinned ? 'You picked this one — open the picker to change it' : gifCount > 1 ? 'Shuffle GIF' : 'Choose a GIF'}>
          <Button type="button" variant="ghost" size="icon-sm" onClick={onShuffle} disabled={pinned || gifCount < 2} aria-label="Shuffle GIF">
            <Shuffle />
          </Button>
        </Tooltip>
        <Tooltip content="Give me an idea">
          <Button type="button" variant="ghost" size="icon-sm" onClick={onIdea} aria-label="Suggest a line">
            <Dice5 />
          </Button>
        </Tooltip>
      </div>
    </div>
  );
}

interface RowProps extends ActionsProps {
  step: DraftStep;
  index: number;
  canDelete: boolean;
  onText: (t: string) => void;
  onDelete: () => void;
}

export function StepRow({ step, index, canDelete, onText, onDelete, ...tools }: RowProps) {
  const drag = useDragControls();
  return (
    <Reorder.Item
      value={step}
      dragListener={false}
      dragControls={drag}
      layout="position"
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: 'auto' }}
      exit={{ opacity: 0, height: 0, transition: { duration: 0.2 } }}
      className="relative list-none"
      whileDrag={{ scale: 1.02, zIndex: 10 }}
    >
      <div className="surface-inset flex flex-col gap-3 p-3 sm:flex-row sm:items-center">
        <div className="flex flex-1 items-start gap-2">
          <button
            type="button"
            aria-label="Drag to reorder"
            onPointerDown={(e) => drag.start(e)}
            className="focus-ring mt-2.5 cursor-grab touch-none rounded-md p-1 text-muted hover:text-fg active:cursor-grabbing"
          >
            <GripVertical className="size-4" />
          </button>
          <div className="flex-1">
            <div className="mb-1.5 flex items-center gap-2 text-xs font-semibold text-muted">
              <span>After No #{index + 1}</span>
              <MoodDot index={index} />
            </div>
            <Textarea value={step.text} maxLength={LIMITS.text} onChange={(e) => onText(e.target.value)} aria-label={`Line after No number ${index + 1}`} placeholder="What do they see now?" />
          </div>
        </div>
        <div className="flex items-center justify-end gap-1 sm:flex-col-reverse sm:items-end sm:gap-2">
          <Tooltip content={canDelete ? 'Remove' : 'Keep at least one'}>
            <Button type="button" variant="ghost" size="icon-sm" onClick={onDelete} disabled={!canDelete} aria-label="Remove line">
              <Trash2 />
            </Button>
          </Tooltip>
          <StepTools {...tools} />
        </div>
      </div>
    </Reorder.Item>
  );
}

function MoodDot({ index }: { index: number }) {
  const heat = Math.min(index, 4);
  return (
    <motion.span className="inline-flex gap-0.5" aria-hidden>
      {Array.from({ length: 5 }, (_, i) => (
        <span key={i} className={cn('h-1.5 w-3 rounded-full', i <= heat ? 'bg-accent' : 'romantic:bg-white/10 tease:bg-black/10')} />
      ))}
    </motion.span>
  );
}
