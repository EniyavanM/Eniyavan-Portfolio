import { describe, expect, it } from 'vitest';
import { isPlaceholder, listPlaceholderFields } from '@/utils/placeholders';

describe('isPlaceholder', () => {
  it('treats bracketed values as placeholders', () => {
    expect(isPlaceholder('[Your University]')).toBe(true);
  });

  it('treats example.com addresses and URLs as placeholders', () => {
    expect(isPlaceholder('you@example.com')).toBe(true);
    expect(isPlaceholder('https://example.com/profile')).toBe(true);
  });

  it('treats null, undefined and blank strings as placeholders', () => {
    expect(isPlaceholder(null)).toBe(true);
    expect(isPlaceholder(undefined)).toBe(true);
    expect(isPlaceholder('   ')).toBe(true);
  });

  it('accepts real values', () => {
    expect(isPlaceholder('Chennai')).toBe(false);
    expect(isPlaceholder('https://github.com/someone')).toBe(false);
  });
});

describe('listPlaceholderFields', () => {
  it('returns dot paths of nested placeholder strings', () => {
    expect(listPlaceholderFields({ a: { b: '[X]' }, c: 'ok' })).toEqual(['a.b']);
  });

  it('walks arrays with index paths and reports null fields', () => {
    expect(listPlaceholderFields({ list: ['ok', '[Y]'], gone: null })).toEqual(['list.1', 'gone']);
  });
});
