/**
 * Engineering activity, computed only from published content at build time.
 * Every number here is derived from entries passed in; nothing is stored or estimated.
 * Dates are Asia/Kolkata calendar dates (YYYY-MM-DD).
 */
import { addDays, weekdayMondayFirst } from './dates';

export type ActivityKind = 'lab' | 'journal' | 'troubleshooting';

export interface ActivityItem {
  date: string;
  kind: ActivityKind;
  topics: string[];
  /** Labs only: true when the lab task is completed. */
  completed?: boolean;
  title: string;
  href: string;
}

export interface ActivitySummary {
  completedLabs: number;
  activeDays: number;
  currentStreak: number;
  longestStreak: number;
  topics: string[];
  total: number;
}

export interface HeatCell {
  date: string;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
  items: ActivityItem[];
  /** False for days after `today` in the current week. */
  inRange: boolean;
}

export function normalizeTopic(topic: string): string {
  return topic
    .trim()
    .toLowerCase()
    .replace(/[-_\s]+/g, ' ');
}

export function summarize(items: ActivityItem[], today: string): ActivitySummary {
  const past = items.filter((i) => i.date <= today);
  const days = new Set(past.map((i) => i.date));
  const sorted = [...days].sort();

  let longest = 0;
  let run = 0;
  let prev: string | undefined;
  for (const d of sorted) {
    run = prev && addDays(prev, 1) === d ? run + 1 : 1;
    longest = Math.max(longest, run);
    prev = d;
  }

  // Current streak ends today, or yesterday if today has no entry yet.
  let cursor = days.has(today) ? today : addDays(today, -1);
  let current = 0;
  while (days.has(cursor)) {
    current += 1;
    cursor = addDays(cursor, -1);
  }

  const topics = [...new Set(past.flatMap((i) => i.topics.map(normalizeTopic)).filter(Boolean))];

  return {
    completedLabs: past.filter((i) => i.kind === 'lab' && i.completed === true).length,
    activeDays: days.size,
    currentStreak: current,
    longestStreak: longest,
    topics,
    total: past.length,
  };
}

export function buildHeatmap(items: ActivityItem[], today: string, weeks = 53): HeatCell[][] {
  const lastMonday = addDays(today, -weekdayMondayFirst(today));
  const start = addDays(lastMonday, -(weeks - 1) * 7);

  const byDate = new Map<string, ActivityItem[]>();
  for (const item of items) {
    if (item.date < start || item.date > today) continue;
    const list = byDate.get(item.date) ?? [];
    list.push(item);
    byDate.set(item.date, list);
  }
  const max = Math.max(0, ...[...byDate.values()].map((l) => l.length));

  const grid: HeatCell[][] = [];
  for (let w = 0; w < weeks; w++) {
    const week: HeatCell[] = [];
    for (let d = 0; d < 7; d++) {
      const date = addDays(start, w * 7 + d);
      const dayItems = byDate.get(date) ?? [];
      const count = dayItems.length;
      const level =
        count === 0 ? 0 : (Math.min(4, Math.max(1, Math.ceil((count / max) * 4))) as 1 | 2 | 3 | 4);
      week.push({ date, count, level, items: dayItems, inRange: date <= today });
    }
    grid.push(week);
  }
  return grid;
}
