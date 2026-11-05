import { LIMITS } from '../../shared/types';
import type { Gif, Mood, ProposalInput, Step, Theme } from '../../shared/types';

export type ValidationResult = { ok: true; value: ProposalInput } | { ok: false; error: string };

const THEMES: readonly Theme[] = ['romantic', 'tease'];
export const MOODS: readonly Mood[] = ['ask', 'unsure', 'pleading', 'dramatic', 'begging', 'celebrate'];
const MAX_GIF_DIM = 4000;
const MAX_GIF_TITLE = 140;

// C0 + DEL + C1 control characters.
// eslint-disable-next-line no-control-regex
const CONTROL_CHARS = /[\u0000-\u001F\u007F-\u009F]/g;

class Invalid extends Error {}

function fail(msg: string): never {
  throw new Invalid(msg);
}

export function cleanString(s: string): string {
  return s.replace(CONTROL_CHARS, '').trim();
}

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

function reqText(v: unknown, field: string, max: number): string {
  if (typeof v !== 'string') fail(`${field}: must be a string`);
  const s = cleanString(v);
  if (!s) fail(`${field}: required`);
  if (s.length > max) fail(`${field}: max ${max} characters`);
  return s;
}

export function isMood(v: unknown): v is Mood {
  return typeof v === 'string' && (MOODS as readonly string[]).includes(v);
}

/** True for https URLs on giphy.com or any *.giphy.com subdomain (no credentials, default port). */
export function isGiphyUrl(v: unknown): v is string {
  if (typeof v !== 'string' || v.length > 2048) return false;
  let u: URL;
  try {
    u = new URL(v);
  } catch {
    return false;
  }
  const host = u.hostname.toLowerCase();
  return (
    u.protocol === 'https:' &&
    !u.username &&
    !u.password &&
    !u.port &&
    (host === 'giphy.com' || host.endsWith('.giphy.com'))
  );
}

function dim(v: unknown, field: string): number {
  if (typeof v !== 'number' || !Number.isFinite(v) || v <= 0 || v > MAX_GIF_DIM) {
    fail(`${field}: must be a positive number ≤ ${MAX_GIF_DIM}`);
  }
  return v;
}

function parseGif(v: unknown, field: string): Gif | null {
  if (v === null || v === undefined) return null;
  if (!isRecord(v)) fail(`${field}: must be an object or null`);
  if (!isMood(v.mood)) fail(`${field}.mood: invalid`);
  const width = dim(v.width, `${field}.width`);
  const height = dim(v.height, `${field}.height`);

  let title: string | undefined;
  if (v.title !== undefined && v.title !== null) {
    if (typeof v.title !== 'string') fail(`${field}.title: must be a string`);
    title = cleanString(v.title);
    if (title.length > MAX_GIF_TITLE) fail(`${field}.title: max ${MAX_GIF_TITLE} characters`);
  }

  const gif: Gif = { source: 'giphy', url: '', width, height, mood: v.mood };
  if (v.source === 'giphy') {
    if (!isGiphyUrl(v.url)) fail(`${field}.url: must be an https giphy.com URL`);
    gif.url = new URL(v.url).href;
    if (v.mp4 !== undefined && v.mp4 !== null && v.mp4 !== '') {
      if (!isGiphyUrl(v.mp4)) fail(`${field}.mp4: must be an https giphy.com URL`);
      gif.mp4 = new URL(v.mp4).href;
    }
  } else if (v.source === 'fallback') {
    if (v.url !== '') fail(`${field}.url: must be empty for fallback gifs`);
    gif.source = 'fallback';
  } else {
    fail(`${field}.source: invalid`);
  }
  if (title) gif.title = title;
  return gif;
}

function parseStep(v: unknown, field: string): Step {
  if (!isRecord(v)) fail(`${field}: must be an object`);
  return { text: reqText(v.text, `${field}.text`, LIMITS.text), gif: parseGif(v.gif, `${field}.gif`) };
}

export function validateInput(body: unknown): ValidationResult {
  try {
    if (!isRecord(body)) fail('body: must be an object');
    if (typeof body.theme !== 'string' || !(THEMES as readonly string[]).includes(body.theme)) {
      fail('theme: invalid');
    }
    const theme = body.theme as Theme;
    const from = reqText(body.from, 'from', LIMITS.name);
    const to = reqText(body.to, 'to', LIMITS.name);
    const question = parseStep(body.question, 'question');

    if (!Array.isArray(body.noSteps)) fail('noSteps: must be an array');
    if (body.noSteps.length < LIMITS.minNoSteps || body.noSteps.length > LIMITS.maxNoSteps) {
      fail(`noSteps: must have ${LIMITS.minNoSteps}-${LIMITS.maxNoSteps} items`);
    }
    const noSteps = body.noSteps.map((s, i) => parseStep(s, `noSteps[${i}]`));

    const yesMessage = reqText(body.yesMessage, 'yesMessage', LIMITS.yesMessage);
    const yesGif = parseGif(body.yesGif, 'yesGif');

    return { ok: true, value: { theme, from, to, question, noSteps, yesMessage, yesGif } };
  } catch (e) {
    if (e instanceof Invalid) return { ok: false, error: e.message };
    throw e;
  }
}
