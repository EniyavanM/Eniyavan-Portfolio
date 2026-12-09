import { describe, expect, it } from 'vitest';
import { getNavItems } from '@/data/navigation';

const labels = (v: Parameters<typeof getNavItems>[0]) => getNavItems(v).map((i) => i.label);

describe('getNavItems', () => {
  it('hides Lab, Writing, Achievements and Experience when they have no visible content', () => {
    expect(
      labels({
        lab: false,
        writing: false,
        achievements: false,
        awsLabs: false,
        experience: false,
      }),
    ).toEqual(['Home', 'About', 'Projects', 'Resume', 'Contact']);
  });

  it('places Lab after Projects and Writing and Achievements before Resume when visible', () => {
    expect(
      labels({ lab: true, writing: true, achievements: true, awsLabs: true, experience: false }),
    ).toEqual([
      'Home',
      'About',
      'Projects',
      'AWS Labs',
      'Lab',
      'Writing',
      'Achievements',
      'Resume',
      'Contact',
    ]);
  });

  it('adds Experience after About when enabled', () => {
    expect(
      labels({ lab: false, writing: false, achievements: false, awsLabs: false, experience: true }),
    ).toEqual(['Home', 'About', 'Experience', 'Projects', 'Resume', 'Contact']);
  });

  it('gives every item an absolute href', () => {
    for (const item of getNavItems({
      lab: true,
      writing: true,
      achievements: true,
      awsLabs: true,
      experience: true,
    })) {
      expect(item.href.startsWith('/')).toBe(true);
    }
  });
});
