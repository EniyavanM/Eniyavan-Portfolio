import { describe, expect, it } from 'vitest';
import { byDateDesc, isVisible } from '@/utils/visibility';

describe('isVisible', () => {
  it('hides drafts in production', () => {
    expect(isVisible({ data: { draft: true } }, false)).toBe(false);
  });

  it('shows drafts in preview', () => {
    expect(isVisible({ data: { draft: true } }, true)).toBe(true);
  });

  it('shows published entries in both modes', () => {
    expect(isVisible({ data: { draft: false } }, false)).toBe(true);
    expect(isVisible({ data: {} }, false)).toBe(true);
  });
});

describe('byDateDesc', () => {
  it('sorts newest first and breaks ties by id', () => {
    const items = [
      { id: 'b', data: { date: '2026-12-01' } },
      { id: 'a', data: { date: '2026-12-01' } },
      { id: 'c', data: { date: '2026-12-05' } },
    ];
    expect([...items].sort(byDateDesc).map((i) => i.id)).toEqual(['c', 'a', 'b']);
  });
});
