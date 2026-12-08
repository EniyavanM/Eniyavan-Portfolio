// Prints WCAG contrast ratios for the design tokens in src/styles/global.css.
// Usage: node scripts/contrast-report.mjs
import { readFileSync } from 'node:fs';

const css = readFileSync(new URL('../src/styles/global.css', import.meta.url), 'utf8');

function block(selector) {
  const start = css.indexOf(`${selector} {`);
  const end = css.indexOf('}', start);
  const vars = {};
  for (const m of css.slice(start, end).matchAll(/--([\w-]+):\s*oklch\(([^)]+)\)/g)) {
    const [l, c, h] = m[2].split(/\s+/).map(Number);
    vars[m[1]] = [l, c, h];
  }
  return vars;
}

function oklchToLinearSrgb([L, C, H]) {
  const a = C * Math.cos((H * Math.PI) / 180);
  const b = C * Math.sin((H * Math.PI) / 180);
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const clamp = (v) => Math.min(1, Math.max(0, v));
  return [
    clamp(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s),
    clamp(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s),
    clamp(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s),
  ];
}

const luminance = (v) => {
  const [r, g, b] = oklchToLinearSrgb(v);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a, b) => {
  const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};

const PAIRS = [
  ['fg', 'bg', 4.5],
  ['fg-muted', 'bg', 4.5],
  ['fg-muted', 'surface', 4.5],
  ['fg-subtle', 'bg', 4.5],
  ['fg-subtle', 'surface', 4.5],
  ['accent', 'bg', 4.5],
  ['accent-strong', 'bg', 4.5],
  ['on-accent', 'accent-fill', 4.5],
  ['warn', 'bg', 4.5],
  ['warn', 'surface', 4.5],
  ['line-strong', 'bg', 1.5],
  ['heat-4', 'bg', 3],
  ['heat-1', 'bg', 1.2],
];

let failed = false;
for (const [name, sel] of [
  ['light', ':root'],
  ['dark', '[data-theme="dark"]'],
]) {
  const v = block(sel);
  console.log(`\n${name}`);
  for (const [fg, bg, min] of PAIRS) {
    if (!v[fg] || !v[bg]) continue;
    const r = ratio(v[fg], v[bg]);
    const ok = r >= min;
    if (!ok) failed = true;
    console.log(
      `${ok ? 'ok  ' : 'FAIL'} ${fg.padEnd(14)} on ${bg.padEnd(12)} ${r.toFixed(2)}:1 (min ${min})`,
    );
  }
}
process.exit(failed ? 1 : 0);
