/** Per-browser list of links this person created (a convenience only — nothing depends on it). */
export interface SavedLink {
  id: string;
  secret: string;
  to: string;
  expiresAt: number;
}
const KEY = 'bemine:links';

export function loadLinks(): SavedLink[] {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? '[]') as SavedLink[];
    return raw.filter((l) => l && l.expiresAt > Date.now());
  } catch {
    return [];
  }
}

export function saveLink(link: SavedLink) {
  try {
    const next = [link, ...loadLinks().filter((l) => l.id !== link.id)].slice(0, 10);
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* ignore */
  }
}

export const linkUrl = (id: string) => `${window.location.origin}/p/${id}`;
export const resultUrl = (id: string, secret: string) => `${window.location.origin}/r/${id}?s=${secret}`;
