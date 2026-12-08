import { describe, expect, it } from 'vitest';
import { profile } from '@/data/profile';
import { articleJsonLd, breadcrumbJsonLd, personJsonLd } from '@/utils/seo';

const base = { ...profile, links: { github: null, linkedin: null }, email: 'you@example.com' };

describe('personJsonLd', () => {
  it('omits sameAs when no links are configured', () => {
    expect(personJsonLd(base)).not.toHaveProperty('sameAs');
  });

  it('lists only configured links in sameAs', () => {
    const p = personJsonLd({
      ...base,
      links: { github: 'https://github.com/someone', linkedin: null },
    });
    expect(p.sameAs).toEqual(['https://github.com/someone']);
  });

  it('never publishes a placeholder email or location', () => {
    const p = personJsonLd({ ...base, location: '[City, Country]' });
    expect(p).not.toHaveProperty('email');
    expect(p).not.toHaveProperty('address');
  });

  it('includes a real email when set', () => {
    expect(personJsonLd({ ...base, email: 'me@realmail.dev' }).email).toBe(
      'mailto:me@realmail.dev',
    );
  });

  it('does not claim an employer or credentials', () => {
    const p = personJsonLd(base);
    expect(p).not.toHaveProperty('worksFor');
    expect(p).not.toHaveProperty('hasCredential');
  });
});

describe('breadcrumbJsonLd', () => {
  it('numbers items from 1 with absolute URLs', () => {
    const b = breadcrumbJsonLd(
      [
        { label: 'Home', href: '/' },
        { label: 'Projects', href: '/projects' },
      ],
      'https://example.com',
    );
    expect(b.itemListElement[1]).toEqual({
      '@type': 'ListItem',
      position: 2,
      name: 'Projects',
      item: 'https://example.com/projects',
    });
  });
});

describe('articleJsonLd', () => {
  it('uses the calendar date and the author name', () => {
    const a = articleJsonLd({
      title: 'T',
      description: 'D',
      date: '2026-12-08',
      url: 'https://example.com/w/t',
    });
    expect(a.datePublished).toBe('2026-12-08');
    expect(a.author).toEqual({ '@type': 'Person', name: profile.name });
  });
});
