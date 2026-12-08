/**
 * Professional experience and practical learning.
 * TEST DATA: every entry below is a placeholder. Keep `profile.showExperience` false until
 * real entries exist. Never list an internship, job or certificate that did not happen.
 */
export interface ExperienceEntry {
  kind: 'work' | 'internship' | 'education' | 'learning';
  title: string;
  org: string;
  period: string;
  points: string[];
}

export const experience: ExperienceEntry[] = [
  {
    kind: 'education',
    title: '[Degree, Major]',
    org: '[Your University]',
    period: '[Start Year – End Year]',
    points: ['[Relevant coursework, e.g. Operating Systems, Computer Networks, DBMS]'],
  },
  {
    kind: 'learning',
    title: 'Self-directed cloud and DevOps practice',
    org: 'Personal lab',
    period: '[Start month] – present',
    points: [
      'Building AWS lab environments and documenting each one in the Lab section.',
      'Writing up errors as troubleshooting notes with root cause and verification.',
    ],
  },
];
