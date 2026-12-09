import type {
  AppealResponse,
  InitResponse,
  OkResponse,
  PlayerProfile,
  SubmitResponse,
} from '../../shared/api';

const post = async <T>(path: string, body: unknown): Promise<T> => {
  const res = await fetch(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return (await res.json()) as T;
};

export const fetchInit = async (): Promise<InitResponse> => {
  const res = await fetch('/api/init');
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return (await res.json()) as InitResponse;
};

export const submitOfficial = (day: number, keys: string[], visa: string) =>
  post<SubmitResponse>('/api/submit', { day, keys, visa });

export const submitPractice = (day: number, keys: string[], visa: string) =>
  post<{ newStamp: boolean; profile: PlayerProfile }>('/api/practice', {
    day,
    keys,
    visa,
  });

export const postLetter = (day: number, note: string) =>
  post<OkResponse>('/api/comment', { day, note });

export const setFlairOptIn = (on: boolean) =>
  post<OkResponse>('/api/flair', { on });

export const proposeReason = (text: string) =>
  post<OkResponse>('/api/propose', { text });

export const msUntilNextDay = (): number => {
  const now = new Date();
  const next = Date.UTC(
    now.getUTCFullYear(),
    now.getUTCMonth(),
    now.getUTCDate() + 1
  );
  return next - now.getTime();
};

export const formatCountdown = (ms: number): string => {
  const h = Math.floor(ms / 3_600_000);
  const m = Math.floor((ms % 3_600_000) / 60_000);
  return `${h}h ${m.toString().padStart(2, '0')}m`;
};

export const fileAppeal = (day: number, visa: string) =>
  post<AppealResponse>('/api/appeal', { day, visa });

export const savePhoto = (photo: string) =>
  post<OkResponse>('/api/photo', { photo });
