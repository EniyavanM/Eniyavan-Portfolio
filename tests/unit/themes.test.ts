import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { activeTheme, resolveTheme, themes } from '../../theme.config';

describe('portfolio design selection', () => {
  it('uses the configured design when there is no override', () => {
    expect(resolveTheme()).toBe(activeTheme);
  });

  it.each(themes)('can preview %s without changing the default', (name) => {
    expect(resolveTheme(name)).toBe(name);
    expect(existsSync(`src/themes/${name}/Home.astro`)).toBe(true);
    expect(resolveTheme()).toBe(activeTheme);
  });

  it('rejects unregistered designs before resolving a file path', () => {
    expect(() => resolveTheme('../articwhite')).toThrow('Unknown portfolio theme');
  });
});
