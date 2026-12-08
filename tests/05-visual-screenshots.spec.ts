import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test, expect } from '@playwright/test';
import { attachPageHealthMonitor } from './helpers/page-monitors';

const DEFAULT_ARTIFACT_DIR =
  '/Users/mgt/.gemini/antigravity/brain/d8beb4c4-b98c-4b7e-a217-059029f9037b';

function resolveScreenshotDir(): string {
  if (process.env.SCREENSHOT_OUT_DIR) {
    fs.mkdirSync(process.env.SCREENSHOT_OUT_DIR, { recursive: true });
    return process.env.SCREENSHOT_OUT_DIR;
  }
  if (fs.existsSync(path.dirname(DEFAULT_ARTIFACT_DIR))) {
    fs.mkdirSync(DEFAULT_ARTIFACT_DIR, { recursive: true });
    return DEFAULT_ARTIFACT_DIR;
  }
  const fallback = path.join(os.tmpdir(), 'coral-gardens-screenshots');
  fs.mkdirSync(fallback, { recursive: true });
  return fallback;
}

async function waitForVisualSettle(page: import('@playwright/test').Page) {
  await page.evaluate(async () => {
    if ('fonts' in document) {
      await document.fonts.ready;
    }
  });
  await page.waitForTimeout(350);
}

test.describe('5. Full-Window Visual Captures (1440x900)', () => {
  test('captures consistent 1440x900 full-window views across all perspectives', async ({
    page,
  }) => {
    const outDir = resolveScreenshotDir();
    const monitor = attachPageHealthMonitor(page);
    await page.setViewportSize({ width: 1440, height: 900 });

    const captures: Array<{
      filename: string;
      route: string;
      prepare?: () => Promise<void>;
    }> = [
      {
        filename: '01-arrival-hero.png',
        route: './',
      },
      {
        filename: '02-living-garden-taytu.png',
        route: './entity/taytu/',
      },
      {
        filename: '03-living-garden-layers.png',
        route: './garden/?view=map',
        prepare: async () => {
          await page.getByRole('button', { name: 'Map options' }).click();
          const layersGroup = page.getByRole('group', { name: /Toggle layers of meaning/i });
          for (const layerName of ['Land', 'Exchange', 'Magic']) {
            const btn = layersGroup.getByRole('button', { name: layerName, exact: true });
            if ((await btn.getAttribute('aria-pressed')) !== 'true') {
              await btn.click();
            }
          }
        },
      },
      {
        filename: '04-turning-year.png',
        route: './year/',
      },
      {
        filename: '05-yam-journey.png',
        route: './journey/',
        prepare: async () => {
          const stageNav = page.getByRole('navigation', {
            name: /Stages in The Journey of a Yam/i,
          });
          const stage5 = stageNav.locator('button.yj-stage-tab').nth(4);
          if ((await stage5.count()) > 0) {
            await stage5.click();
          }
        },
      },
      {
        filename: '06-web-of-relations.png',
        route: './relations/',
        prepare: async () => {
          const firstPair = page.locator('.cg-rel-pair-chip').first();
          if ((await firstPair.count()) > 0) {
            await firstPair.click();
            await page.getByRole('button', { name: 'Show path on map' }).click();
            await expect(page.getByRole('region', { name: 'Relationship explorer' })).toBeFocused();
            await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
          }
        },
      },
      {
        filename: '07-words-and-worlds-lexicon.png',
        route: './words/',
      },
      {
        filename: '08-words-ethnography-of-magic.png',
        route: './words/',
        prepare: async () => {
          await page.getByRole('tab', { name: /The Ethnography of Magic/i }).click();
        },
      },
      {
        filename: '09-field-notebook.png',
        route: './notebook/',
      },
    ];

    for (const item of captures) {
      await page.goto(item.route, { waitUntil: 'networkidle' });
      if (item.prepare) {
        await item.prepare();
      }
      await waitForVisualSettle(page);
      const targetPath = path.join(outDir, item.filename);
      await page.screenshot({
        path: targetPath,
        fullPage: false,
      });
      expect(fs.existsSync(targetPath)).toBe(true);
      expect(fs.statSync(targetPath).size).toBeGreaterThan(10_000);
    }

    monitor.assertClean('Visual screenshot captures');
  });
});
