import { describe, expect, it } from 'vitest';
import { applyBase } from '../../scripts/lib/base.mjs';

describe('applyBase', () => {
  const B = '/Eniyavan-Portfolio';
  it('prefixes root-relative href and src', () => {
    expect(applyBase('<a href="/about">x</a><img src="/og.png">', B)).toBe(
      '<a href="/Eniyavan-Portfolio/about">x</a><img src="/Eniyavan-Portfolio/og.png">',
    );
  });
  it('prefixes the root link', () => {
    expect(applyBase('<a href="/">home</a>', B)).toBe('<a href="/Eniyavan-Portfolio/">home</a>');
  });
  it('leaves absolute, protocol-relative, prefixed and anchor links alone', () => {
    const html =
      '<a href="https://x.dev/a"></a><a href="//cdn.x/a"></a><a href="/Eniyavan-Portfolio/_astro/a.css"></a><a href="#main"></a>';
    expect(applyBase(html, B)).toBe(html);
  });
  it('does nothing without a base', () => {
    expect(applyBase('<a href="/about"></a>', '')).toBe('<a href="/about"></a>');
  });
});
