// Builds a "preview" variant of the site with drafts visible and indexing disabled.
// Output goes to dist-preview/ so it never mixes with the production dist/.
import { spawnSync } from 'node:child_process';

const result = spawnSync('pnpm', ['exec', 'astro', 'build', '--outDir', 'dist-preview'], {
  stdio: 'inherit',
  shell: process.platform === 'win32',
  env: { ...process.env, SHOW_DRAFTS: 'true' },
});
process.exit(result.status ?? 1);
