import type {
  LeaderboardResponse,
  ShareRequest,
  ShareResponse,
  StateResponse,
  SubmitRequest,
  SubmitResponse,
} from '../shared/api';

async function request<T>(
  url: string,
  body?: SubmitRequest | ShareRequest,
  signal?: AbortSignal
): Promise<T> {
  const init: RequestInit = body
    ? {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      }
    : {};
  if (signal) init.signal = signal;
  const response = await fetch(url, init);
  if (!response.ok) {
    const detail: unknown = await response.json().catch(() => null);
    throw new Error(
      detail &&
        typeof detail === 'object' &&
        'message' in detail &&
        typeof detail.message === 'string'
        ? detail.message
        : 'The desk could not be reached. Try again.'
    );
  }
  return response.json();
}
export const readDesk = (id?: number, cover = false, signal?: AbortSignal) =>
  request<StateResponse>(
    '/api/state' + (id ? '?caseId=' + id : cover ? '?cover=1' : ''),
    undefined,
    signal
  );
export const submitStamp = (input: SubmitRequest) =>
  request<SubmitResponse>('/api/submit', input);
export const shareCard = (input: ShareRequest) =>
  request<ShareResponse>('/api/share-comment', input);
export const readBoard = (id: number, signal?: AbortSignal) =>
  request<LeaderboardResponse>(
    '/api/leaderboard?caseId=' + id,
    undefined,
    signal
  );
export const errorText = (e: unknown) =>
  e instanceof Error ? e.message : 'The desk could not be reached.';
