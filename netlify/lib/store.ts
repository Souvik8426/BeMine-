import { getStore } from '@netlify/blobs';
import { promises as fs } from 'node:fs';
import path from 'node:path';

/** Minimal key/value abstraction over Netlify Blobs (prod) or a JSON-file store (local dev). */
export interface KV {
  get(key: string): Promise<any | null>;
  set(key: string, value: object): Promise<void>;
  delete(key: string): Promise<void>;
  list(prefix: string): Promise<string[]>;
}

const STORE_NAME = 'bemine';

function onNetlify(): boolean {
  const env = process.env;
  return Boolean(
    env.NETLIFY_BLOBS_CONTEXT ||
      (globalThis as { Netlify?: unknown }).Netlify ||
      env.NETLIFY === 'true' ||
      env.NETLIFY_DEV === 'true',
  );
}

function blobsKV(): KV {
  const store = getStore({ name: STORE_NAME, consistency: 'strong' });
  return {
    async get(key) {
      const v = await store.get(key, { type: 'json' });
      return v ?? null;
    },
    async set(key, value) {
      await store.setJSON(key, value);
    },
    async delete(key) {
      await store.delete(key);
    },
    async list(prefix) {
      const { blobs } = await store.list({ prefix });
      return blobs.map((b) => b.key);
    },
  };
}

/** One JSON file per key under `<cwd>/.data/`. Keys are percent-encoded into flat filenames. */
function fileKV(dir = path.resolve(process.cwd(), '.data')): KV {
  const SUFFIX = '.json';
  const fileFor = (key: string) =>
    path.join(dir, encodeURIComponent(key).replace(/\./g, '%2E') + SUFFIX);
  const ensureDir = () => fs.mkdir(dir, { recursive: true });

  return {
    async get(key) {
      try {
        return JSON.parse(await fs.readFile(fileFor(key), 'utf8'));
      } catch (e) {
        if ((e as NodeJS.ErrnoException).code === 'ENOENT') return null;
        throw e;
      }
    },
    async set(key, value) {
      await ensureDir();
      const file = fileFor(key);
      const tmp = `${file}.${process.pid}.${Date.now()}.tmp`;
      await fs.writeFile(tmp, JSON.stringify(value));
      await fs.rename(tmp, file);
    },
    async delete(key) {
      await fs.rm(fileFor(key), { force: true });
    },
    async list(prefix) {
      let names: string[];
      try {
        names = await fs.readdir(dir);
      } catch (e) {
        if ((e as NodeJS.ErrnoException).code === 'ENOENT') return [];
        throw e;
      }
      const keys: string[] = [];
      for (const n of names) {
        if (!n.endsWith(SUFFIX)) continue;
        let key: string;
        try {
          key = decodeURIComponent(n.slice(0, -SUFFIX.length));
        } catch {
          continue;
        }
        if (key.startsWith(prefix)) keys.push(key);
      }
      return keys;
    },
  };
}

let cached: KV | undefined;

export function getKV(): KV {
  // Netlify Blobs context is per-request in some runtimes, so don't cache the blobs store.
  if (onNetlify()) return blobsKV();
  return (cached ??= fileKV());
}
