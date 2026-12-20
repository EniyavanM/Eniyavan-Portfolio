export const themes = ['theme-1', 'articwhite'] as const;
export type Theme = (typeof themes)[number];

// GitHub Pages builds this design. A local preview never edits this setting.
export const activeTheme: Theme = 'theme-1';

export function resolveTheme(name: string = activeTheme): Theme {
  const theme = themes.find((id) => id === name);
  if (!theme) throw new Error(`Unknown portfolio theme "${name}". Choose ${themes.join(' or ')}.`);
  return theme;
}
