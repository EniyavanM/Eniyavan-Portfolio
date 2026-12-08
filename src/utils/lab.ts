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

import { getEntry } from 'astro:content';
import { showDrafts } from '@/data/site';
import { isVisible } from './visibility';

type Ref = { collection: 'projects' | 'labs' | 'journal' | 'troubleshooting'; id: string };

const HREF: Record<Ref['collection'], string> = {
  projects: '/projects',
  labs: '/lab/tasks',
  journal: '/lab/journal',
  troubleshooting: '/lab/troubleshooting',
};

/** Resolves references to {label, href}, dropping targets that are not visible (drafts in production). */
export async function resolveEvidence(
  refs: Ref[],
): Promise<{ label: string; href: string; kind: Ref['collection'] }[]> {
  const out = [];
  for (const ref of refs) {
    const entry = await getEntry(ref.collection, ref.id);
    if (!entry || !isVisible(entry as { data: { draft?: boolean } }, showDrafts)) continue;
    out.push({
      label: entry.data.title,
      href: `${HREF[ref.collection]}/${ref.id}`,
      kind: ref.collection,
    });
  }
  return out;
}
