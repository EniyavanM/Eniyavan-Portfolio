import type { Profile } from '@/data/profile';
import { profile as siteProfile } from '@/data/profile';
import { site } from '@/data/site';
import { isPlaceholder } from './placeholders';
import { absoluteUrl } from './url';

const SITE_URL = (import.meta.env?.SITE as string | undefined) ?? 'https://example.com';

/** schema.org Person built only from configured, real values. No employer or credentials. */
export function personJsonLd(
  p: Profile,
  siteUrl = SITE_URL,
): Record<string, unknown> & { sameAs?: string[]; email?: string } {
  const sameAs = [p.links.github, p.links.linkedin].filter((l): l is string => !isPlaceholder(l));
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: p.name,
    jobTitle: p.designation,
    description: p.intro,
    url: siteUrl,
    knowsAbout: ['DevOps', 'Cloud architecture', 'Amazon Web Services', 'Software development'],
    ...(sameAs.length ? { sameAs } : {}),
    ...(!isPlaceholder(p.email) ? { email: `mailto:${p.email}` } : {}),
    ...(!isPlaceholder(p.location)
      ? { address: { '@type': 'PostalAddress', addressLocality: p.location } }
      : {}),
  };
}

export function websiteJsonLd(siteUrl = SITE_URL) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: site.titleSuffix,
    url: siteUrl,
  };
}

export function breadcrumbJsonLd(items: { label: string; href: string }[], siteUrl = SITE_URL) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: item.label,
      item: absoluteUrl(item.href, siteUrl).replace(/\/$/, item.href === '/' ? '/' : ''),
    })),
  };
}

export function articleJsonLd(a: {
  title: string;
  description: string;
  date: string;
  updated?: string;
  url: string;
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: a.title,
    description: a.description,
    datePublished: a.date,
    dateModified: a.updated ?? a.date,
    url: a.url,
    author: { '@type': 'Person', name: siteProfile.name },
  };
}
