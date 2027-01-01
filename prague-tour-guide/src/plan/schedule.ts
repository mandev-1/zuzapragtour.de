/** Date rules behind plan.ts. Days are 'YYYY-MM-DD' strings, so they compare as text. */

type Offset = '' | `+${number}` | `-${number}`;
export type PlanDate = `${number}-${number}` | `${number}-${number}-${number}` | `advent${Offset}` | `easter${Offset}`;
export type Phase = readonly [first: PlanDate, last: PlanDate];
export type Plan = Record<string, { about: string; phases: Record<string, Phase> }>;

const DAY = 86_400_000;
const iso = (ms: number) => new Date(ms).toISOString().slice(0, 10);

/** Fourth Sunday before Christmas Day. */
function advent(year: number): number {
  const christmas = Date.UTC(year, 11, 25);
  return christmas - ((new Date(christmas).getUTCDay() || 7) + 21) * DAY;
}

/** Gregorian Easter Sunday (Meeus). */
function easter(year: number): number {
  const a = year % 19, b = Math.floor(year / 100), c = year % 100;
  const h = (19 * a + b - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30;
  const l = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - h - (c % 4)) % 7;
  const n = h + l - 7 * Math.floor((a + 11 * h + 22 * l) / 451) + 114;
  return Date.UTC(year, Math.floor(n / 31) - 1, (n % 31) + 1);
}

/** The day a rule means in the given year. */
export function resolve(rule: PlanDate, year: number): string {
  if (/^\d{4}-\d\d-\d\d$/.test(rule)) return rule;
  const fixed = rule.match(/^(\d\d)-(\d\d)$/);
  if (fixed) {
    const [month, day] = [Number(fixed[1]), Number(fixed[2])];
    const lastDay = new Date(Date.UTC(year, month, 0)).getUTCDate(); // 02-29 is the end of February
    return iso(Date.UTC(year, month - 1, Math.min(day, lastDay)));
  }
  const moving = rule.match(/^(advent|easter)([+-]\d+)?$/);
  if (!moving) throw new Error(`plan: unknown date "${rule}"`);
  return iso((moving[1] === 'advent' ? advent : easter)(year) + Number(moving[2] ?? 0) * DAY);
}

/** The phase running on `day`, or the next one: its first and last day. */
export function nextRun([first, last]: Phase, day: string): [string, string] | null {
  const year = Number(day.slice(0, 4));
  for (const y of [year - 1, year, year + 1]) {
    const start = resolve(first, y);
    let end = resolve(last, y);
    if (end < start) end = resolve(last, y + 1);
    if (end >= day) return [start, end];
  }
  return null;
}

/** Name of the phase running on `day`, or null. */
export function phaseOn<P extends Record<string, Phase>>(phases: P, day: string): (keyof P & string) | null {
  for (const name of Object.keys(phases)) {
    const run = nextRun(phases[name], day);
    if (run && run[0] <= day) return name;
  }
  return null;
}

/** Today in Prague, whatever time zone the guest is in. */
export const pragueDay = (date: Date) =>
  new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Prague', year: 'numeric', month: '2-digit', day: '2-digit' }).format(date);
