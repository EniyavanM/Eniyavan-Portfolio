/**
 * Base-path helpers. The site normally lives at the domain root, but a GitHub Pages project
 * site is served from /<repo>/. Set BASE_PATH at build time (see docs/deployment.md).
 */
const BASE = (import.meta.env.BASE_URL ?? '/').replace(/\/$/, '');

/** Prefix a root-relative path with the base path: '/about' → '/Eniyavan-Portfolio/about'. */
export function withBase(path: string): string {
  if (!BASE || !path.startsWith('/') || path.startsWith('//')) return path;
  if (path === BASE || path.startsWith(`${BASE}/`)) return path;
  return `${BASE}${path}`;
}

/** Remove the base path from a pathname so it can be compared with root-relative hrefs. */
export function stripBase(pathname: string): string {
  if (!BASE) return pathname;
  if (pathname === BASE) return '/';
  return pathname.startsWith(`${BASE}/`) ? pathname.slice(BASE.length) : pathname;
}

/** Absolute URL for a root-relative path on this site, base path included. */
export function absoluteUrl(path: string, site: URL | string | undefined): string {
  return new URL(withBase(path), site).href;
}
