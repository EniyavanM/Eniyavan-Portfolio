/**
 * Placeholder convention: unknown personal details are kept configurable rather than invented.
 * A value counts as a placeholder when it is missing, blank, wrapped in [brackets],
 * or points at the reserved example.com domain.
 */
export function isPlaceholder(value: string | null | undefined): boolean {
  if (value === null || value === undefined) return true;
  const v = value.trim();
  if (v === '') return true;
  if (/^\[.*\]$/.test(v)) return true;
  if (/(^|[@./])example\.com\b/i.test(v)) return true;
  return false;
}

/** Lists dot paths of every placeholder string (or null) inside a plain object/array tree. */
export function listPlaceholderFields(obj: unknown, prefix = ''): string[] {
  const out: string[] = [];
  const visit = (value: unknown, path: string) => {
    if (value === null) {
      out.push(path);
    } else if (typeof value === 'string') {
      if (isPlaceholder(value)) out.push(path);
    } else if (Array.isArray(value)) {
      value.forEach((v, i) => {
        visit(v, path ? `${path}.${i}` : String(i));
      });
    } else if (typeof value === 'object' && value !== undefined) {
      for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
        visit(v, path ? `${path}.${k}` : k);
      }
    }
  };
  visit(obj, prefix);
  return out;
}
