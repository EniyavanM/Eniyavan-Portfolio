import { describe, expect, it } from 'vitest';
import { type ActivityItem, buildHeatmap, normalizeTopic, summarize } from '@/utils/activity';

const item = (date: string, over: Partial<ActivityItem> = {}): ActivityItem => ({
  date,
  kind: 'journal',
  topics: [],
  title: `Entry ${date}`,
  href: `/lab/journal/${date}`,
  ...over,
});

describe('summarize', () => {
  it('returns zeros for no activity', () => {
    expect(summarize([], '2026-12-08')).toEqual({
      completedLabs: 0,
      activeDays: 0,
      currentStreak: 0,
      longestStreak: 0,
      topics: [],
      total: 0,
    });
  });

  it('counts a streak that ends today', () => {
    const s = summarize(
      ['2026-12-06', '2026-12-07', '2026-12-08'].map((d) => item(d)),
      '2026-12-08',
    );
    expect(s.currentStreak).toBe(3);
    expect(s.longestStreak).toBe(3);
  });

  it('keeps the current streak alive when today has no entry yet', () => {
    const s = summarize(
      ['2026-12-06', '2026-12-07', '2026-12-08'].map((d) => item(d)),
      '2026-12-09',
    );
    expect(s.currentStreak).toBe(3);
  });

  it('breaks the current streak after a missed day but keeps the longest', () => {
    const s = summarize(
      ['2026-12-06', '2026-12-07', '2026-12-08'].map((d) => item(d)),
      '2026-12-10',
    );
    expect(s.currentStreak).toBe(0);
    expect(s.longestStreak).toBe(3);
  });

  it('counts several entries on one day as one active day', () => {
    const s = summarize([item('2026-12-08'), item('2026-12-08', { kind: 'lab' })], '2026-12-08');
    expect(s.activeDays).toBe(1);
    expect(s.total).toBe(2);
  });

  it('finds the longest streak across a month boundary', () => {
    const s = summarize(
      ['2026-11-29', '2026-11-30', '2026-12-01', '2026-12-02', '2026-12-05'].map((d) => item(d)),
      '2026-12-05',
    );
    expect(s.longestStreak).toBe(4);
    expect(s.currentStreak).toBe(1);
  });

  it('normalizes and de-duplicates topics', () => {
    const s = summarize(
      [item('2026-12-08', { topics: ['AWS IAM', 'aws-iam', ' Docker '] })],
      '2026-12-08',
    );
    expect(s.topics).toEqual(['aws iam', 'docker']);
  });

  it('counts only completed labs as completed tasks', () => {
    const s = summarize(
      [
        item('2026-12-01', { kind: 'lab', completed: true }),
        item('2026-12-02', { kind: 'lab', completed: false }),
        item('2026-12-03', { kind: 'troubleshooting', completed: true }),
      ],
      '2026-12-08',
    );
    expect(s.completedLabs).toBe(1);
  });

  it('ignores entries dated after today', () => {
    const s = summarize([item('2026-12-09')], '2026-12-08');
    expect(s.total).toBe(0);
    expect(s.activeDays).toBe(0);
  });
});

describe('normalizeTopic', () => {
  it('lowercases, trims and treats hyphens and spaces alike', () => {
    expect(normalizeTopic('  CI-CD   Pipelines ')).toBe('ci cd pipelines');
  });
});

describe('buildHeatmap', () => {
  const today = '2026-12-08'; // a Tuesday

  it('has 53 week columns of 7 Monday-first days', () => {
    const grid = buildHeatmap([], today);
    expect(grid).toHaveLength(53);
    for (const week of grid) expect(week).toHaveLength(7);
    expect(grid[52]?.[0]?.date).toBe('2026-12-07'); // Monday of the current week
  });

  it('places today in the last column and marks later days out of range', () => {
    const grid = buildHeatmap([], today);
    const last = grid[52] ?? [];
    expect(last[1]?.date).toBe(today);
    expect(last[1]?.inRange).toBe(true);
    expect(last[2]?.inRange).toBe(false);
    expect(last[6]?.date).toBe('2026-12-13');
  });

  it('assigns level 0 to empty days and 4 to the busiest day', () => {
    const grid = buildHeatmap(
      [item('2026-12-08'), item('2026-12-08'), item('2026-12-08'), item('2026-12-07')],
      today,
    );
    const last = grid[52] ?? [];
    expect(last[1]?.count).toBe(3);
    expect(last[1]?.level).toBe(4);
    expect(last[0]?.level).toBeGreaterThan(0);
    expect(last[0]?.level).toBeLessThan(4);
    expect(grid[0]?.[0]?.level).toBe(0);
  });

  it('attaches entries to their day and handles a leap day', () => {
    const grid = buildHeatmap([item('2028-02-29', { title: 'Leap' })], '2028-03-01');
    const cell = grid.flat().find((c) => c.date === '2028-02-29');
    expect(cell?.items.map((i) => i.title)).toEqual(['Leap']);
  });

  it('excludes entries older than the window', () => {
    const grid = buildHeatmap([item('2020-01-01')], today);
    expect(grid.flat().every((c) => c.count === 0)).toBe(true);
  });
});
