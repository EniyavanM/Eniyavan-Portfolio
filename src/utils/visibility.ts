/** Pure visibility rules, shared by pages, feeds, sitemaps and activity metrics. */
export function isVisible(entry: { data: { draft?: boolean } }, showDrafts: boolean): boolean {
  return showDrafts || entry.data.draft !== true;
}

export function byDateDesc(
  a: { id: string; data: { date: string } },
  b: { id: string; data: { date: string } },
): number {
  if (a.data.date !== b.data.date) return a.data.date < b.data.date ? 1 : -1;
  return a.id.localeCompare(b.id);
}
