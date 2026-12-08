import { execSync } from 'node:child_process';
import { istToday } from './dates';

export interface BuildInfo {
  /** Short commit hash of the build, or "local" when git is unavailable. */
  sha: string;
  /** Full hash when known, for linking. */
  fullSha: string | null;
  /** Build date in Asia/Kolkata, YYYY-MM-DD. */
  builtAt: string;
}

let cached: BuildInfo | undefined;

function readSha(): string | null {
  // Cloudflare Pages exposes the deployed commit; GitHub Actions exposes GITHUB_SHA.
  const fromEnv = process.env.CF_PAGES_COMMIT_SHA || process.env.GITHUB_SHA;
  if (fromEnv) return fromEnv;
  try {
    return execSync('git rev-parse HEAD', { stdio: ['ignore', 'pipe', 'ignore'] })
      .toString()
      .trim();
  } catch {
    return null;
  }
}

export function getBuildInfo(): BuildInfo {
  if (!cached) {
    const full = readSha();
    cached = {
      sha: full ? full.slice(0, 7) : 'local',
      fullSha: full,
      builtAt: istToday(),
    };
  }
  return cached;
}
