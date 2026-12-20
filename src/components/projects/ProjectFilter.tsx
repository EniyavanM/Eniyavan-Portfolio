import { useEffect, useState } from 'react';

export interface FilterOption {
  value: string;
  label: string;
  count: number;
}

interface Props {
  options: FilterOption[];
  total: number;
  /** CSS selector of the server-rendered list whose items carry data-categories. */
  listSelector: string;
}

/**
 * Progressive enhancement: the project list is server-rendered and fully visible without JS.
 * This island only shows/hides rows and keeps the choice in the URL (?category=cloud).
 */
export default function ProjectFilter({ options, total, listSelector }: Props) {
  const [active, setActive] = useState<string>('all');

  useEffect(() => {
    const fromUrl = new URLSearchParams(window.location.search).get('category');
    if (fromUrl && options.some((o) => o.value === fromUrl)) setActive(fromUrl);
  }, [options]);

  useEffect(() => {
    const rows = document.querySelectorAll<HTMLElement>(`${listSelector} [data-categories]`);
    let shown = 0;
    for (const row of rows) {
      const match = active === 'all' || (row.dataset.categories ?? '').split(' ').includes(active);
      row.hidden = !match;
      if (match) shown++;
    }
    const status = document.querySelector('[data-filter-status]');
    if (status) {
      status.textContent =
        active === 'all'
          ? `Showing ${total} ${total === 1 ? 'project' : 'projects'}`
          : `Showing ${shown} of ${total} ${total === 1 ? 'project' : 'projects'}`;
    }
    const url = new URL(window.location.href);
    if (active === 'all') url.searchParams.delete('category');
    else url.searchParams.set('category', active);
    window.history.replaceState(null, '', url);
  }, [active, listSelector, total]);

  const all: FilterOption = { value: 'all', label: 'All', count: total };
  return (
    <fieldset className="flex flex-wrap gap-2" aria-label="Filter projects by area">
      <legend className="sr-only">Filter projects by area</legend>
      {[all, ...options].map((o) => (
        <button
          key={o.value}
          type="button"
          aria-pressed={active === o.value}
          onClick={() => setActive(o.value)}
          className="inline-flex h-9 items-center gap-2 rounded-xs border border-line px-3 text-data text-muted transition-colors hover:border-line-strong hover:text-fg aria-pressed:border-accent aria-pressed:bg-accent-soft aria-pressed:text-fg"
        >
          {o.label}
          <span className="font-mono text-micro text-subtle">{o.count}</span>
        </button>
      ))}
    </fieldset>
  );
}
