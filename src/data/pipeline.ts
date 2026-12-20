/**
 * Deployment path in .github/workflows/deploy.yml; Playwright runs separately in CI.
 */
import { getBuildInfo } from '@/utils/build-info';

const { sha } = getBuildInfo();
export const stages = [
  { name: 'Commit', detail: sha, mono: true },
  { name: 'Check', detail: 'Biome · astro check' },
  { name: 'Unit tests', detail: 'Vitest' },
  { name: 'Build', detail: 'Astro static' },
  { name: 'Deploy', detail: 'GitHub Pages' },
  { name: 'Publish', detail: 'Static site' },
] satisfies { name: string; detail: string; mono?: boolean }[];
