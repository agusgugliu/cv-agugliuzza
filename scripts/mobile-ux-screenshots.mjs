import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';

const baseUrl = process.env.PREVIEW_URL || 'http://127.0.0.1:4173';
const outDir = process.env.OUT_DIR || '/opt/cursor/artifacts/mobile-ux-after';
const label = process.env.LABEL || 'after';

const viewports = {
  mobile: { width: 390, height: 844 },
  desktop: { width: 1440, height: 900 },
};

const shots = [
  { name: `${label}-mobile-hero-390`, viewport: 'mobile', actions: [] },
  {
    name: `${label}-mobile-menu-390`,
    viewport: 'mobile',
    actions: [
      async (page) => {
        await page.getByRole('button', { name: /Section menu|Menú de secciones/ }).click();
        await page.waitForTimeout(400);
      },
    ],
  },
  {
    name: `${label}-mobile-track-390`,
    viewport: 'mobile',
    actions: [
      async (page) => {
        await page.locator('#work').scrollIntoViewIfNeeded();
        await page.waitForTimeout(500);
      },
    ],
  },
  {
    name: `${label}-mobile-contact-390`,
    viewport: 'mobile',
    actions: [
      async (page) => {
        await page.locator('#contact').scrollIntoViewIfNeeded();
        await page.waitForTimeout(500);
      },
    ],
  },
  {
    name: `${label}-desktop-hero-1440`,
    viewport: 'desktop',
    actions: [],
  },
];

fs.mkdirSync(outDir, { recursive: true });

const browser = await chromium.launch();
const context = await browser.newContext();
const page = await context.newPage();

for (const shot of shots) {
  const vp = viewports[shot.viewport];
  await page.setViewportSize(vp);
  await page.goto(baseUrl, { waitUntil: 'networkidle' });
  for (const action of shot.actions) {
    await action(page);
  }
  const overflow = await page.evaluate(() => ({
    sw: document.documentElement.scrollWidth,
    cw: document.documentElement.clientWidth,
  }));
  if (overflow.sw > overflow.cw + 1) {
    console.warn(`Horizontal overflow on ${shot.name}: ${overflow.sw} > ${overflow.cw}`);
  }
  await page.screenshot({ path: path.join(outDir, `${shot.name}.png`), fullPage: shot.viewport === 'desktop' && shot.name.includes('hero') ? false : false });
}

await browser.close();
console.log(`Saved screenshots to ${outDir}`);