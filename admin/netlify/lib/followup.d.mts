interface L {
  status: string; duplicateOf: string | null; waitingOn: 'us' | 'client' | null; nextFollowUpAt: string | null;
  confirmedDateTime: string | null; updatedAt: string;
}
interface T { confirmedDateTime?: string | null; guide?: string | null; durationMinutes?: number | null }
export const STALE_DAYS: { us: number; client: number };
export const ASSUMED_MINUTES: number;
export function today(now?: Date): string;
export function isClosed(l: Pick<L, 'status' | 'duplicateOf'>): boolean;
export function turn(l: Pick<L, 'status' | 'duplicateOf' | 'waitingOn'>): 'us' | 'client' | null;
export function attention(l: L, now?: Date): { kind: 'due' | 'past' | 'stale'; days: number } | null;
export function collision(a: T, b: T): 'sure' | 'maybe' | null;
