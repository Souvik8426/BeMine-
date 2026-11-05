import { timingSafeEqual } from 'node:crypto';
import { LIMITS } from '../../shared/types';
import type {
  CreateResponse,
  Gif,
  ProposalResult,
  PublicProposal,
  StoredProposal,
} from '../../shared/types';
import { randomString } from './ids';
import { getKV, type KV } from './store';
import { cleanString, isGiphyUrl, isMood, validateInput } from './validate';

export type Params = Record<string, string>;
export type Handler = (req: Request, params: Params) => Promise<Response>;

const MAX_CREATE_BODY = 32 * 1024;
const MAX_ANSWER_BODY = 1024;
const HOUR_MS = 60 * 60 * 1000;
const ID_RE = new RegExp(`^[A-Za-z0-9]{${LIMITS.idLength}}$`);
const P_PREFIX = 'p/';
const RL_PREFIX = 'rl/';

// ---------- helpers ----------

function json(status: number, body: unknown, cache = 'no-store'): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': cache,
      'x-robots-tag': 'noindex',
      'x-content-type-options': 'nosniff',
    },
  });
}

const err = (status: number, error: string, extra?: Record<string, unknown>) =>
  json(status, { error, ...extra });

class BodyError extends Error {
  constructor(public status: number, public code: string) {
    super(code);
  }
}

async function readJson(req: Request, max: number): Promise<unknown> {
  const declared = Number(req.headers.get('content-length'));
  if (Number.isFinite(declared) && declared > max) throw new BodyError(413, 'payload_too_large');
  const buf = await req.arrayBuffer();
  if (buf.byteLength > max) throw new BodyError(413, 'payload_too_large');
  try {
    return JSON.parse(new TextDecoder().decode(buf));
  } catch {
    throw new BodyError(400, 'invalid_json');
  }
}

function clientIp(req: Request): string {
  const nf = req.headers.get('x-nf-client-connection-ip')?.trim();
  if (nf) return nf;
  const xff = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim();
  return xff || 'local';
}

async function sha256Hex(s: string): Promise<string> {
  const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return Array.from(new Uint8Array(d), (b) => b.toString(16).padStart(2, '0')).join('');
}

const hourBucket = (now: number) => Math.floor(now / HOUR_MS);
const pKey = (id: string) => `${P_PREFIX}${id}`;

function safeEqual(a: string, b: string): boolean {
  const ab = Buffer.from(a, 'utf8');
  const bb = Buffer.from(b, 'utf8');
  if (ab.length !== bb.length) {
    // Still do a comparison so timing doesn't trivially reveal length mismatch.
    timingSafeEqual(bb, bb);
    return false;
  }
  return timingSafeEqual(ab, bb);
}

type Loaded = { ok: true; p: StoredProposal } | { ok: false; res: Response };

/** Loads a proposal by id applying format, existence and expiry checks. */
async function load(kv: KV, id: string | undefined, now = Date.now()): Promise<Loaded> {
  if (!id || !ID_RE.test(id)) return { ok: false, res: err(404, 'not_found') };
  const p = (await kv.get(pKey(id))) as StoredProposal | null;
  if (!p) return { ok: false, res: err(404, 'not_found') };
  if (!(p.expiresAt > now)) {
    await kv.delete(pKey(id));
    return { ok: false, res: err(410, 'expired') };
  }
  return { ok: true, p };
}

function toPublic(p: StoredProposal): PublicProposal {
  const { resultSecret: _s, answer: _a, firstOpenedAt: _f, ...rest } = p;
  return rest;
}

function toResult(p: StoredProposal): ProposalResult {
  const { resultSecret: _s, ...rest } = p;
  return rest;
}

// ---------- handlers ----------

/** POST /api/create */
export const create: Handler = async (req) => {
  let body: unknown;
  try {
    body = await readJson(req, MAX_CREATE_BODY);
  } catch (e) {
    if (e instanceof BodyError) return err(e.status, e.code);
    throw e;
  }
  const v = validateInput(body);
  if (!v.ok) return err(400, 'invalid', { message: v.error });

  const kv = getKV();
  const now = Date.now();

  // Rate limit (hashed IP, per hour bucket).
  const ipHash = (await sha256Hex(`bemine:${clientIp(req)}`)).slice(0, 32);
  const rlKey = `${RL_PREFIX}${ipHash}/${hourBucket(now)}`;
  const rl = (await kv.get(rlKey)) as { count?: number } | null;
  const count = typeof rl?.count === 'number' ? rl.count : 0;
  if (count >= LIMITS.createsPerIpPerHour) return err(429, 'rate_limited');
  await kv.set(rlKey, { count: count + 1 });

  let id = '';
  for (let i = 0; i < 5; i++) {
    const candidate = randomString(LIMITS.idLength);
    if (!(await kv.get(pKey(candidate)))) {
      id = candidate;
      break;
    }
  }
  if (!id) return err(503, 'id_collision');

  const stored: StoredProposal = {
    ...v.value,
    id,
    createdAt: now,
    expiresAt: now + LIMITS.ttlMs,
    resultSecret: randomString(LIMITS.secretLength),
  };
  await kv.set(pKey(id), stored);

  const out: CreateResponse = { id, resultSecret: stored.resultSecret, expiresAt: stored.expiresAt };
  return json(201, out);
};

/** GET /api/p/:id */
export const getProposal: Handler = async (_req, params) => {
  const kv = getKV();
  const l = await load(kv, params.id);
  if (!l.ok) return l.res;
  const p = l.p;
  if (!p.firstOpenedAt) {
    p.firstOpenedAt = Date.now();
    await kv.set(pKey(p.id), p);
  }
  return json(200, toPublic(p));
};

/** POST /api/p/:id/answer  body: { noCount: number } */
export const answer: Handler = async (req, params) => {
  const kv = getKV();
  const l = await load(kv, params.id);
  if (!l.ok) return l.res;

  let body: unknown;
  try {
    body = await readJson(req, MAX_ANSWER_BODY);
  } catch (e) {
    if (e instanceof BodyError) return err(e.status, e.code);
    throw e;
  }
  const raw = (body as { noCount?: unknown } | null)?.noCount;
  if (typeof raw !== 'number' || !Number.isFinite(raw)) {
    return err(400, 'invalid', { message: 'noCount: must be a number' });
  }
  const noCount = Math.min(999, Math.max(0, Math.floor(raw)));

  const p = l.p;
  if (!p.answer) {
    p.answer = { yesAt: Date.now(), noCount };
    await kv.set(pKey(p.id), p);
  }
  return json(200, { ok: true });
};

/** GET /api/r/:id?s=<secret> */
export const result: Handler = async (req, params) => {
  const kv = getKV();
  const l = await load(kv, params.id);
  if (!l.ok) return l.res;
  const s = new URL(req.url).searchParams.get('s') ?? '';
  if (!safeEqual(s, l.p.resultSecret)) return err(404, 'not_found');
  return json(200, toResult(l.p));
};

interface GiphyImage {
  url?: string;
  webp?: string;
  mp4?: string;
  width?: string | number;
  height?: string | number;
}
interface GiphyItem {
  title?: string;
  images?: { fixed_height?: GiphyImage };
}

/** GET /api/gif?q=<query>&mood=<mood> */
export const gifSearch: Handler = async (req) => {
  const url = new URL(req.url);
  const q = cleanString(url.searchParams.get('q') ?? '');
  if (q.length < 1 || q.length > 80) return err(400, 'invalid_query');
  const moodParam = url.searchParams.get('mood');
  const mood = isMood(moodParam) ? moodParam : 'ask';

  const key = process.env.GIPHY_API_KEY;
  if (!key) return json(200, { gifs: [], configured: false });

  const CACHE = 'public, max-age=3600';
  try {
    const api = new URL('https://api.giphy.com/v1/gifs/search');
    api.search = new URLSearchParams({
      api_key: key,
      q,
      limit: '16',
      rating: 'pg-13',
      lang: 'en',
      bundle: 'messaging_non_clips',
    }).toString();
    const res = await fetch(api, { signal: AbortSignal.timeout(5000) });
    if (!res.ok) throw new Error(`giphy ${res.status}`);
    const data = (await res.json()) as { data?: GiphyItem[] };
    const gifs: Gif[] = [];
    for (const item of Array.isArray(data.data) ? data.data : []) {
      const img = item?.images?.fixed_height;
      if (!img) continue;
      const gUrl = img.webp || img.url;
      const width = Number(img.width);
      const height = Number(img.height);
      if (!isGiphyUrl(gUrl)) continue;
      if (!(width > 0 && width <= 4000 && height > 0 && height <= 4000)) continue;
      const gif: Gif = { source: 'giphy', url: gUrl, width, height, mood };
      if (img.mp4 && isGiphyUrl(img.mp4)) gif.mp4 = img.mp4;
      const title = typeof item.title === 'string' ? cleanString(item.title).slice(0, 140) : '';
      if (title) gif.title = title;
      gifs.push(gif);
    }
    return json(200, { gifs, configured: true }, CACHE);
  } catch {
    return json(200, { gifs: [], configured: true, error: 'upstream' }, 'no-store');
  }
};

/** Deletes expired proposals and stale rate-limit buckets. Returns number of keys deleted. */
export async function cleanup(now = Date.now()): Promise<number> {
  const kv = getKV();
  let deleted = 0;

  for (const key of await kv.list(P_PREFIX)) {
    const p = (await kv.get(key)) as StoredProposal | null;
    if (p && typeof p.expiresAt === 'number' && p.expiresAt > now) continue;
    await kv.delete(key);
    deleted++;
  }

  const current = hourBucket(now);
  for (const key of await kv.list(RL_PREFIX)) {
    const bucket = Number(key.split('/')[2]);
    if (Number.isFinite(bucket) && bucket >= current - 2) continue;
    await kv.delete(key);
    deleted++;
  }
  return deleted;
}

// ---------- router ----------

interface Route {
  method: string;
  pattern: RegExp;
  keys: string[];
  handler: Handler;
}

const routes: Route[] = [
  { method: 'POST', pattern: /^\/api\/create\/?$/, keys: [], handler: create },
  { method: 'GET', pattern: /^\/api\/p\/([^/]+)\/?$/, keys: ['id'], handler: getProposal },
  { method: 'POST', pattern: /^\/api\/p\/([^/]+)\/answer\/?$/, keys: ['id'], handler: answer },
  { method: 'GET', pattern: /^\/api\/r\/([^/]+)\/?$/, keys: ['id'], handler: result },
  { method: 'GET', pattern: /^\/api\/gif\/?$/, keys: [], handler: gifSearch },
];

/** Dispatches an /api/* request. Shared by the Netlify function and the local Vite dev middleware. */
export async function route(req: Request): Promise<Response> {
  const { pathname } = new URL(req.url);
  const method = req.method.toUpperCase();
  const matching = routes
    .map((r) => ({ r, m: r.pattern.exec(pathname) }))
    .filter((x): x is { r: Route; m: RegExpExecArray } => x.m !== null);

  if (matching.length === 0) return err(404, 'not_found');
  const hit = matching.find((x) => x.r.method === method);
  if (!hit) {
    const res = err(405, 'method_not_allowed');
    res.headers.set('allow', [...new Set(matching.map((x) => x.r.method))].join(', '));
    return res;
  }

  const params: Params = {};
  hit.r.keys.forEach((k, i) => {
    let v = hit.m[i + 1] ?? '';
    try {
      v = decodeURIComponent(v);
    } catch {
      /* keep raw; id validation will reject it */
    }
    params[k] = v;
  });

  try {
    return await hit.r.handler(req, params);
  } catch (e) {
    console.error('[bemine] handler error', e);
    return err(500, 'server_error');
  }
}
