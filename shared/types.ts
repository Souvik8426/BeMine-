export type Theme = 'romantic' | 'tease';

/** Mood buckets used for GIF search + built-in fallback art. */
export type Mood = 'ask' | 'unsure' | 'pleading' | 'dramatic' | 'begging' | 'celebrate';

export interface Gif {
  source: 'giphy' | 'fallback';
  /** giphy: animated webp/gif url. fallback: unused (empty string). */
  url: string;
  /** giphy: mp4 url (smaller, smoother) when available. */
  mp4?: string;
  width: number;
  height: number;
  title?: string;
  /** Mood used to render built-in art when source === 'fallback'. */
  mood: Mood;
}

export interface Step {
  text: string;
  gif: Gif | null;
}

/** What the creator submits. */
export interface ProposalInput {
  theme: Theme;
  from: string;
  to: string;
  /** The opening question. */
  question: Step;
  /** Follow-up lines shown after each "No". */
  noSteps: Step[];
  /** Shown after "Yes". */
  yesMessage: string;
  yesGif: Gif | null;
}

export interface Answer {
  yesAt: number;
  noCount: number;
}

export interface StoredProposal extends ProposalInput {
  id: string;
  createdAt: number;
  expiresAt: number;
  resultSecret: string;
  firstOpenedAt?: number;
  answer?: Answer;
}

/** What the recipient receives (never includes the secret). */
export type PublicProposal = Omit<StoredProposal, 'resultSecret' | 'answer' | 'firstOpenedAt'>;

/** What the creator's private result page receives. */
export type ProposalResult = Omit<StoredProposal, 'resultSecret'>;

export interface CreateResponse {
  id: string;
  resultSecret: string;
  expiresAt: number;
}

export const LIMITS = {
  name: 40,
  text: 200,
  yesMessage: 400,
  minNoSteps: 1,
  maxNoSteps: 8,
  ttlMs: 48 * 60 * 60 * 1000,
  idLength: 10,
  secretLength: 24,
  createsPerIpPerHour: 20,
} as const;
