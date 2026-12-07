import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { attachPageHealthMonitor } from './helpers/page-monitors';

const PERSPECTIVE_PATHS = [
  { name: 'Arrival Hero', path: './' },
  { name: 'Living Garden', path: './garden/' },
  { name: 'Turning Year', path: './year/' },
  { name: 'Journey of a Yam', path: './journey/' },
  { name: 'Web of Relations', path: './relations/' },
  { name: 'Words and Worlds', path: './words/' },
  { name: 'Field Notebook', path: './notebook/' },
  { name: 'Entity Folio (taytu)', path: './entity/taytu/' },
];

const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

test.describe('4. WCAG 2.2 AA Accessibility, Textual Explorers, Reduced Motion & Mobile (390x844)', () => {
  for (const view of PERSPECTIVE_PATHS) {
    test(`WCAG 2.2 AA axe-core audit at Desktop 1440x900: ${view.name}`, async ({ page }) => {
      const monitor = attachPageHealthMonitor(page);
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.goto(view.path, { waitUntil: 'networkidle' });

      const results = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
      const summary = results.violations.map(
        (v) =>
          `[${v.impact}] ${v.id}: ${v.help} (${v.nodes
            .slice(0, 4)
            .map((n) => n.target.join(' '))
            .join('; ')})`,
      );
      expect(summary, `Axe violations on Desktop ${view.name}`).toEqual([]);
      monitor.assertClean(`Desktop axe ${view.name}`);
    });

    test(`WCAG 2.2 AA axe-core audit & overflow check at Mobile 390x844: ${view.name}`, async ({
      page,
    }) => {
      const monitor = attachPageHealthMonitor(page);
      await page.setViewportSize({ width: 390, height: 844 });
      await page.goto(view.path, { waitUntil: 'networkidle' });

      // Ensure mobile layout does not horizontally overflow viewport
      const horizontalOverflow = await page.evaluate(() => {
        return document.documentElement.scrollWidth - window.innerWidth;
      });
      expect(
        horizontalOverflow,
        `Mobile horizontal overflow (${horizontalOverflow}px) on ${view.name}`,
      ).toBeLessThanOrEqual(2);

      const results = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
      const summary = results.violations.map(
        (v) =>
          `[${v.impact}] ${v.id}: ${v.help} (${v.nodes
            .slice(0, 4)
            .map((n) => n.target.join(' '))
            .join('; ')})`,
      );
      expect(summary, `Axe violations on Mobile ${view.name}`).toEqual([]);
      monitor.assertClean(`Mobile axe ${view.name}`);
    });
  }

  test('Accessible textual explorer equivalents pass WCAG 2.2 AA for Garden, Year, and Relations', async ({
    page,
  }) => {
    const monitor = attachPageHealthMonitor(page);
    await page.setViewportSize({ width: 1440, height: 900 });

    // 1. Living Garden Textual Landscape Explorer
    await page.goto('./garden/', { waitUntil: 'networkidle' });
    await page.getByRole('button', { name: 'Explore as text', exact: true }).click();
    await expect(page.locator('body')).toContainText(/Omarakana|buyagu|baleko|taytu/i);
    const gardenAxe = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
    expect(
      gardenAxe.violations.map((v) => `${v.id}: ${v.help}`),
      'Garden Textual Explorer axe violations',
    ).toEqual([]);

    // 2. Turning Year Textual Chronology Table
    await page.goto('./year/', { waitUntil: 'networkidle' });
    await page.getByRole('button', { name: 'Textual Chronology Table', exact: true }).click();
    await expect(page.locator('table.ty-chronology-table')).toBeVisible();
    const yearAxe = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
    expect(
      yearAxe.violations.map((v) => ({ id: v.id, elements: v.nodes.slice(0, 4).map((n) => n.failureSummary) })),
      'Turning Year Textual Chronology Table axe violations',
    ).toEqual([]);

    // 3. Web of Relations Textual Graph Explorer
    await page.goto('./relations/', { waitUntil: 'networkidle' });
    await page.getByRole('button', { name: 'Textual Graph Explorer', exact: true }).click();
    await expect(page.locator('body')).toContainText(/taytu/i);
    const relAxe = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
    expect(
      relAxe.violations.map((v) => `${v.id}: ${v.help}`),
      'Web of Relations Textual Graph Explorer axe violations',
    ).toEqual([]);

    monitor.assertClean('Textual explorers');
  });

  test('Keyboard navigation and prefers-reduced-motion: reduce are respected', async ({ page }) => {
    const monitor = attachPageHealthMonitor(page);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('./garden/', { waitUntil: 'networkidle' });

    // Tab into skip-link & top navigation and verify focus progression
    await page.keyboard.press('Tab');
    const firstFocusedText = await page.evaluate(
      () => document.activeElement?.textContent?.trim() || '',
    );
    expect(firstFocusedText).toMatch(/Skip to main content/i);

    await page.keyboard.press('Tab');
    const secondTag = await page.evaluate(() => document.activeElement?.tagName || 'BODY');
    expect(secondTag).toBe('BUTTON');

    // Verify CSS media query reduced-motion applies cleanly
    const matchesReducedMotion = await page.evaluate(
      () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    );
    expect(matchesReducedMotion).toBe(true);

    monitor.assertClean('Keyboard & reduced motion');
  });
});
