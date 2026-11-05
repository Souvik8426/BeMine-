import type { Mood, Theme } from '../../shared/types';

/** Base search phrase for each theme × mood. Tuned to give GIPHY clear, PG results. */
const BASE: Record<Theme, Record<Mood, string>> = {
  romantic: {
    ask: 'romantic love',
    unsure: 'are you sure love',
    pleading: 'puppy eyes please',
    dramatic: 'heartbroken sad',
    begging: 'please love me',
    celebrate: 'happy love yes',
  },
  tease: {
    ask: 'smirk flirty',
    unsure: 'side eye are you sure',
    pleading: 'pretty please cute',
    dramatic: 'dramatic gasp',
    begging: 'begging funny',
    celebrate: 'victory dance',
  },
};

/** Words in the user's own text that carry a strong signal → what to search for. */
const SIGNALS: [RegExp, string][] = [
  [/\bvalentine/i, 'valentine'],
  [/\b(marry|marriage|wife|husband|ring)\b/i, 'proposal'],
  [/\b(date|dinner|movie|coffee)\b/i, 'date'],
  [/\b(kiss|kisses)\b/i, 'kiss'],
  [/\b(hug|cuddle)/i, 'hug'],
  [/\b(cry|crying|tears|sad)\b|😭|😢/i, 'crying'],
  [/\b(please|pls|plz|pretty please)\b|🥺/i, 'please'],
  [/\b(sure|certain|really)\b/i, 'are you sure'],
  [/\b(mom|mum|mother)\b/i, 'telling mom'],
  [/\b(angry|mad)\b|😤/i, 'angry'],
  [/\b(food|pizza|fries|snack|snacks|eat)\b|🍟|🍕/i, 'food'],
  [/\b(dance|dancing)\b/i, 'dance'],
  [/\b(sunset|stars|moon)\b/i, 'sunset'],
  [/\b(heart|hearts)\b|💖|❤️|💗/i, 'heart'],
  [/\b(cute|adorable)\b/i, 'cute'],
  [/\b(sorry)\b/i, 'sorry'],
  [/\b(error|404|bug)\b/i, 'error'],
];

export function moodForNoStep(index: number, total: number): Mood {
  const ladder: Mood[] = ['unsure', 'pleading', 'dramatic', 'begging'];
  if (total <= 1) return 'pleading';
  const pos = Math.round((index / (total - 1)) * (ladder.length - 1));
  return ladder[Math.min(ladder.length - 1, Math.max(0, pos))];
}

/** Build the GIPHY query that matches the energy of a step. */
export function gifQuery(theme: Theme, mood: Mood, text: string): string {
  const hits: string[] = [];
  for (const [re, word] of SIGNALS) {
    if (re.test(text) && !hits.includes(word)) hits.push(word);
    if (hits.length === 1) break; // one strong signal is plenty; more words dilutes results
  }
  const base = BASE[theme][mood];
  return hits.length ? `${hits[0]} ${base.split(' ')[0]}` : base;
}
