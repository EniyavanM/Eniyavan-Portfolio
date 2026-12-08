import { useEffect, useState } from 'react';

interface Variant {
  value: string;
  label: string;
  fileName: string;
  hasPdf: boolean;
}

/** Switches which server-rendered resume is visible; keeps the choice in ?v= for sharing. */
export default function ResumeSwitcher({ variants }: { variants: Variant[] }) {
  const [active, setActive] = useState(variants[0]?.value ?? '');

  useEffect(() => {
    const v = new URLSearchParams(window.location.search).get('v');
    if (v && variants.some((x) => x.value === v)) setActive(v);
  }, [variants]);

  useEffect(() => {
    for (const el of document.querySelectorAll<HTMLElement>('[data-resume-panel]')) {
      el.hidden = el.dataset.resumePanel !== active;
    }
    const url = new URL(window.location.href);
    url.searchParams.set('v', active);
    window.history.replaceState(null, '', url);
  }, [active]);

  const current = variants.find((v) => v.value === active);
  return (
    <div className="flex flex-wrap items-center justify-between gap-4">
      <div
        role="radiogroup"
        aria-label="Resume version"
        className="inline-flex rounded-xs border border-line p-1"
      >
        {variants.map((v) => (
          <button
            key={v.value}
            type="button"
            role="radio"
            aria-checked={active === v.value}
            onClick={() => setActive(v.value)}
            className="h-9 rounded-xs px-3.5 text-data text-muted transition-colors hover:text-fg aria-checked:bg-accent-soft aria-checked:text-fg"
          >
            {v.label}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        {current?.hasPdf && (
          <a
            href={`/resumes/${current.fileName}`}
            download
            className="inline-flex h-10 items-center rounded-xs bg-accent-fill px-4 text-[0.9375rem] font-medium text-on-accent no-underline hover:bg-accent-strong"
          >
            Download PDF
          </a>
        )}
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex h-10 items-center rounded-xs border border-line-strong px-4 text-[0.9375rem] font-medium hover:border-fg"
        >
          Print
        </button>
      </div>
    </div>
  );
}
