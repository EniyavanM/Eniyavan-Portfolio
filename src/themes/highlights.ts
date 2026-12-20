import type { CollectionEntry } from 'astro:content';
import { experience } from '@/data/experience';
import { profile } from '@/data/profile';
import { isPlaceholder } from '@/utils/placeholders';

export function getHighlights(
  labs: CollectionEntry<'awsLabs'>[],
  achievements: CollectionEntry<'achievements'>[],
) {
  const verifiedLabs = labs.filter((lab) => lab.data.status === 'verified' && !lab.data.draft);
  const currentRole =
    profile.showExperience && experience.find((e) => e.kind === 'internship' || e.kind === 'work');
  const certification = achievements
    .filter((e) => e.data.kind === 'certification' && !e.data.draft)
    .sort((a, b) => a.data.order - b.data.order)[0];
  const links = [
    { name: 'github' as const, label: 'GitHub', href: profile.links.github },
    { name: 'linkedin' as const, label: 'LinkedIn', href: profile.links.linkedin },
  ].filter((l) => !isPlaceholder(l.href));
  return { currentRole, certification, verifiedLabs, links };
}

export type HomeProps = ReturnType<typeof getHighlights>;
