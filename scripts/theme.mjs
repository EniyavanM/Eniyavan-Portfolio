import { activeTheme, resolveTheme, themes } from '../theme.config.ts';

const name = process.argv[2];
if (!name || name === 'list') {
  for (const id of themes) console.log(id === activeTheme ? `${id} (default)` : id);
  console.log('Preview with pnpm theme <name>');
} else {
  process.env.PORTFOLIO_THEME = resolveTheme(name);
  const { dev } = await import('astro');
  await dev({});
}
