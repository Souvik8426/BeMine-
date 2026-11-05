import type { Gif, Mood, ProposalInput, Theme } from '../../shared/types';
import { LIMITS } from '../../shared/types';
import { PRESETS } from './presets';
import { gifQuery, moodForNoStep } from './gifQuery';

export interface DraftStep {
  id: string;
  text: string;
  /** Which search result to show; bumped by the 🔀 shuffle button. */
  gifIndex: number;
  /** The creator's own search term. null = auto-match from the text. */
  gifQuery: string | null;
  /** A GIF the creator picked by hand in the picker. Wins over everything else. */
  pinned: Gif | null;
}

export interface Draft {
  theme: Theme;
  from: string;
  to: string;
  question: DraftStep;
  noSteps: DraftStep[];
  yes: DraftStep;
}

let n = 0;
export const newStep = (text: string): DraftStep => ({
  id: `s${Date.now().toString(36)}${n++}`,
  text,
  gifIndex: 0,
  gifQuery: null,
  pinned: null,
});

export function makeDraft(theme: Theme, keep?: Pick<Draft, 'from' | 'to'>): Draft {
  const p = PRESETS[theme];
  return {
    theme,
    from: keep?.from ?? '',
    to: keep?.to ?? '',
    question: newStep(p.question),
    noSteps: p.noSteps.map(newStep),
    yes: newStep(p.yesMessage),
  };
}

/** Is the text content still exactly the theme's defaults (safe to swap on theme change)? */
export function isUntouched(d: Draft) {
  const p = PRESETS[d.theme];
  return (
    d.question.text === p.question &&
    d.yes.text === p.yesMessage &&
    d.noSteps.length === p.noSteps.length &&
    d.noSteps.every((s, i) => s.text === p.noSteps[i])
  );
}

/** Every step in order: question, no-steps, yes — with the mood + query that drives its GIF. */
export interface GifSlot {
  q: string;
  /** What auto-matching would search for (shown as a suggestion in the picker). */
  auto: string;
  mood: Mood;
  index: number;
  pinned: Gif | null;
}

export function gifSlots(d: Draft): GifSlot[] {
  const slot = (mood: Mood, s: DraftStep): GifSlot => {
    const auto = gifQuery(d.theme, mood, s.text);
    return { q: s.gifQuery?.trim() || auto, auto, mood, index: s.gifIndex, pinned: s.pinned };
  };
  return [
    slot('ask', d.question),
    ...d.noSteps.map((s, i) => slot(moodForNoStep(i, d.noSteps.length), s)),
    slot('celebrate', d.yes),
  ];
}

export function toInput(d: Draft, gifs: Gif[]): ProposalInput {
  return {
    theme: d.theme,
    from: d.from.trim(),
    to: d.to.trim(),
    question: { text: d.question.text.trim(), gif: gifs[0] ?? null },
    noSteps: d.noSteps.map((s, i) => ({ text: s.text.trim(), gif: gifs[i + 1] ?? null })),
    yesMessage: d.yes.text.trim(),
    yesGif: gifs[gifs.length - 1] ?? null,
  };
}

export function validateDraft(d: Draft): string | null {
  if (!d.from.trim()) return 'Add your name';
  if (!d.to.trim()) return 'Add their name';
  if (!d.question.text.trim()) return 'Write your question';
  if (d.noSteps.length < LIMITS.minNoSteps) return 'Add at least one line for when they say No';
  if (d.noSteps.some((s) => !s.text.trim())) return 'One of your "No" lines is empty';
  if (!d.yes.text.trim()) return 'Write what they see when they say Yes';
  return null;
}
