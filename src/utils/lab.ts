import type { ActivityItem } from './activity';
import { getVisible } from './content';

/** Activity items from visible lab, journal and troubleshooting entries only. */
export async function getActivityItems(): Promise<ActivityItem[]> {
  const [labs, journal, ts] = await Promise.all([
    getVisible('labs'),
    getVisible('journal'),
    getVisible('troubleshooting'),
  ]);
  return [
    ...labs.map((e) => ({
      date: e.data.date,
      kind: 'lab' as const,
      topics: [e.data.category, ...e.data.tags],
      completed: e.data.status === 'completed',
      title: e.data.title,
      href: `/lab/tasks/${e.id}`,
    })),
    ...journal.map((e) => ({
      date: e.data.date,
      kind: 'journal' as const,
      topics: e.data.topics,
      title: e.data.title,
      href: `/lab/journal/${e.id}`,
    })),
    ...ts.map((e) => ({
      date: e.data.date,
      kind: 'troubleshooting' as const,
      topics: [e.data.category, ...e.data.tags],
      title: e.data.title,
      href: `/lab/troubleshooting/${e.id}`,
    })),
  ];
}
