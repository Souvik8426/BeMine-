import type { CreateResponse, Gif, ProposalInput, ProposalResult, PublicProposal } from '../../shared/types';

export class ApiError extends Error {
  constructor(
    public status: number,
    public code: string,
  ) {
    super(code);
  }
}

async function call<T>(path: string, init?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(path, {
      ...init,
      headers: { 'content-type': 'application/json', ...(init?.headers ?? {}) },
    });
  } catch {
    throw new ApiError(0, 'network');
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(res.status, (data as { error?: string }).error ?? 'unknown');
  return data as T;
}

export const api = {
  create: (input: ProposalInput) => call<CreateResponse>('/api/create', { method: 'POST', body: JSON.stringify(input) }),
  get: (id: string) => call<PublicProposal>(`/api/p/${encodeURIComponent(id)}`),
  answer: (id: string, noCount: number) =>
    call<{ ok: true }>(`/api/p/${encodeURIComponent(id)}/answer`, { method: 'POST', body: JSON.stringify({ noCount }) }),
  result: (id: string, secret: string) =>
    call<ProposalResult>(`/api/r/${encodeURIComponent(id)}?s=${encodeURIComponent(secret)}`),
  gifs: (q: string, mood: string) =>
    call<{ gifs: Gif[]; configured: boolean }>(`/api/gif?q=${encodeURIComponent(q)}&mood=${encodeURIComponent(mood)}`),
};
