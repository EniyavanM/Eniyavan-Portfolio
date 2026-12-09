import { type CollectionEntry, type CollectionKey, getCollection } from 'astro:content';
import type { NavVisibility } from '@/data/navigation';
import { profile } from '@/data/profile';
import { showDrafts } from '@/data/site';
import { byDateDesc, isVisible } from './visibility';

type DatedKey = 'writing' | 'achievements' | 'awsLabs' | 'labs' | 'journal' | 'troubleshooting';

/** Entries visible in the current content mode, newest first. */
export async function getVisible<C extends DatedKey>(collection: C): Promise<CollectionEntry<C>[]> {
  const all = (await getCollection(collection)) as CollectionEntry<C>[];
  return all.filter((e) => isVisible(e, showDrafts)).sort(byDateDesc);
}

export async function getVisibleProjects(): Promise<CollectionEntry<'projects'>[]> {
  const all = await getCollection('projects');
  return all
    .filter((e) => isVisible(e, showDrafts))
    .sort((a, b) => a.data.order - b.data.order || a.data.title.localeCompare(b.data.title));
}

/** Whether a referenced entry is visible (used to drop links to drafts in production). */
export async function isReferenceVisible(ref: { collection: CollectionKey; id: string }) {
  const all = await getCollection(ref.collection);
  const entry = all.find((e) => e.id === ref.id);
  return Boolean(entry && isVisible(entry as { data: { draft?: boolean } }, showDrafts));
}

let navCache: NavVisibility | undefined;

export async function getNavVisibility(): Promise<NavVisibility> {
  if (!navCache) {
    const [labs, journal, troubleshooting, writing, achievements, awsLabs] = await Promise.all([
      getVisible('labs'),
      getVisible('journal'),
      getVisible('troubleshooting'),
      getVisible('writing'),
      getVisible('achievements'),
      getVisible('awsLabs'),
    ]);
    navCache = {
      lab: labs.length + journal.length + troubleshooting.length > 0,
      writing: writing.length > 0,
      achievements: achievements.length > 0,
      awsLabs: awsLabs.length > 0,
      experience: profile.showExperience,
    };
  }
  return navCache;
}

export { showDrafts };
