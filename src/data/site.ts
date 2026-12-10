/**
 * Content mode decides whether drafts are visible.
 * - production (default `astro build`): drafts hidden everywhere, site indexable.
 * - preview (`astro dev` or SHOW_DRAFTS=true build): drafts shown with a badge, site noindex.
 */
export type ContentMode = 'production' | 'preview';

export const showDrafts: boolean =
  import.meta.env.DEV === true || import.meta.env.SHOW_DRAFTS === 'true';

export const contentMode: ContentMode = showDrafts ? 'preview' : 'production';

export const site = {
  title: 'Eniyavan M.',
  titleSuffix: 'Eniyavan M. — DevOps, Cloud & Software',
  description:
    'Portfolio of Eniyavan M., an aspiring DevOps Engineer and Cloud Architect, and Software Developer: engineering case studies, hands-on cloud labs, and resumes.',
  locale: 'en_IN',
  timezone: 'Asia/Kolkata',
} as const;
