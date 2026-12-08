// Renders /og (built) to public/og-default.png at 1200x630. Run after `pnpm build`.
import { spawn } from 'node:child_process';
import { chromium } from '@playwright/test';

const PORT = 4330;
const server = spawn(process.execPath, ['scripts/serve-static.mjs', 'dist', String(PORT)], {
  stdio: 'ignore',
});
await new Promise((r) => setTimeout(r, 600));
const browser = await chromium.launch();
try {
  const page = await browser.newPage({
    viewport: { width: 1200, height: 630 },
    colorScheme: 'light',
  });
  await page.goto(`http://localhost:${PORT}/og`, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({
    path: 'public/og-default.png',
    clip: { x: 0, y: 0, width: 1200, height: 630 },
  });
  console.log('✓ public/og-default.png');
} finally {
  await browser.close();
  server.kill();
}
