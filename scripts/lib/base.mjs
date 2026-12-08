/**
 * Prefixes root-relative href/src attributes with a base path ('/Eniyavan-Portfolio').
 * Leaves protocol-relative, absolute, already-prefixed and in-page links alone.
 * Only attributes change, so hashed inline scripts and styles (CSP) are untouched.
 * @param {string} html
 * @param {string} base
 */
export function applyBase(html, base) {
  const b = base.replace(/\/$/, '');
  if (!b) return html;
  return html.replace(/\b(href|src)="(\/(?!\/)[^"]*)"/g, (all, attr, path) =>
    path === b || path.startsWith(`${b}/`) ? all : `${attr}="${b}${path}"`,
  );
}
