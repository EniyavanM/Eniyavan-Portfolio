import { describe, expect, it } from 'vitest';
import { addDays, formatDate, istToday, readingMinutes } from '@/utils/dates';

describe('istToday', () => {
  it('rolls over to the next calendar day at 18:30 UTC (midnight IST)', () => {
    expect(istToday(new Date('2026-12-07T18:45:00Z'))).toBe('2026-12-08');
  });

  it('stays on the previous day just before midnight IST', () => {
    expect(istToday(new Date('2026-12-07T18:15:00Z'))).toBe('2026-12-07');
  });
});

describe('formatDate', () => {
  it('formats a calendar date without shifting it through UTC', () => {
    expect(formatDate('2026-12-08')).toBe('8 Dec 2026');
    expect(formatDate('2026-01-01')).toBe('1 Jan 2026');
  });
});

describe('addDays', () => {
  it('crosses month, year and leap-day boundaries', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2028-02-28', 1)).toBe('2028-02-29');
    expect(addDays('2028-03-01', -1)).toBe('2028-02-29');
  });
});

describe('readingMinutes', () => {
  it('uses 200 words per minute, rounding up', () => {
    expect(readingMinutes('word '.repeat(450))).toBe(3);
  });

  it('never returns less than one minute', () => {
    expect(readingMinutes('')).toBe(1);
  });

  it('ignores code fences and markup noise', () => {
    const body = `${'word '.repeat(200)}\n\`\`\`bash\n${'cmd '.repeat(1000)}\n\`\`\``;
    expect(readingMinutes(body)).toBe(1);
  });
});
