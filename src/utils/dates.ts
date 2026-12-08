/**
 * Calendar-date helpers. Content dates are `YYYY-MM-DD` strings meaning a calendar day in
 * Asia/Kolkata. They are never parsed with `new Date('YYYY-MM-DD')` for display or grouping,
 * because that is midnight UTC and shifts across time zones.
 *
 * Kept free of Astro imports so Node scripts can import this file directly.
 */
export const TIMEZONE = 'Asia/Kolkata';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** Today's calendar date in Asia/Kolkata, as YYYY-MM-DD. */
export function istToday(now: Date = new Date()): string {
  // en-CA formats as YYYY-MM-DD.
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now);
}

function parts(date: string): [number, number, number] {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  if (!m) throw new Error(`Invalid calendar date "${date}" (expected YYYY-MM-DD)`);
  return [Number(m[1]), Number(m[2]), Number(m[3])];
}

/** Adds whole days to a calendar date using UTC arithmetic (no DST in calendar math). */
export function addDays(date: string, days: number): string {
  const [y, mo, d] = parts(date);
  const t = new Date(Date.UTC(y, mo - 1, d + days));
  return t.toISOString().slice(0, 10);
}

/** 0 = Monday … 6 = Sunday. */
export function weekdayMondayFirst(date: string): number {
  const [y, mo, d] = parts(date);
  return (new Date(Date.UTC(y, mo - 1, d)).getUTCDay() + 6) % 7;
}

/** "8 Dec 2026" */
export function formatDate(date: string): string {
  const [y, mo, d] = parts(date);
  return `${d} ${MONTHS[mo - 1]} ${y}`;
}

/** "Dec 2026" */
export function formatMonth(date: string): string {
  const [y, mo] = parts(date);
  return `${MONTHS[mo - 1]} ${y}`;
}

/** Reading time at 200 wpm, ignoring fenced code blocks and markup. Minimum 1. */
export function readingMinutes(body: string): number {
  const prose = body
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/[#>*_`[\]()|-]/g, ' ');
  const words = prose.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
}
