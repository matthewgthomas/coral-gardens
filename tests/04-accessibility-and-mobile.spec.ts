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
  { name: 'Field Notebook maps', path: './notebook/?view=maps' },
  { name: 'Field Notebook Methodology', path: './notebook/?view=method' },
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

  test('Garden text view passes the WCAG 2.2 AA audit', async ({ page }) => {
    const monitor = attachPageHealthMonitor(page);
    await page.goto('./garden/');
    await page.getByRole('button', { name: 'Explore landmarks', exact: true }).click();
    await expect(page.locator('body')).toContainText(/Omarakana|buyagu|baleko|taytu/i);
    const results = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
    expect(results.violations.map((violation) => violation.id)).toEqual([]);
    monitor.assertClean('Garden text view');
  });

  test('Relations List view passes the WCAG 2.2 AA audit', async ({ page }) => {
    const monitor = attachPageHealthMonitor(page);
    await page.goto('./relations/');
    await page.getByRole('button', { name: 'List', exact: true }).click();
    await expect(page.getByRole('list', { name: 'Concepts' })).toBeVisible();
    const results = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
    expect(results.violations.map((violation) => violation.id)).toEqual([]);
    monitor.assertClean('Relations List view');
  });

  for (const section of ['Words in Context', 'The Ethnography of Magic']) {
    test(`Words and Worlds fits 320px and passes the WCAG 2.2 AA audit in ${section}`, async ({ page }) => {
      const monitor = attachPageHealthMonitor(page);
      await page.setViewportSize({ width: 320, height: 844 });
      await page.goto('./words/');
      await page.getByRole('tab', { name: section, exact: true }).click();
      await expect(page.getByRole('tabpanel', { name: section })).toBeVisible();
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow).toBeLessThanOrEqual(2);
      const results = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
      expect(results.violations.map((violation) => violation.id)).toEqual([]);
      monitor.assertClean(section);
    });
  }

  test('Words and Worlds supports deep links and keyboard selection at 320px', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 844 });
    await page.goto('./words/?entity=urigubu&folio=0');
    await expect(page.getByRole('heading', { name: 'urigubu', exact: true })).toBeVisible();
    await page.getByRole('list', { name: 'Word index' }).getByRole('button', { name: /^baleko/i }).press('Enter');
    await expect(page.getByRole('heading', { name: 'baleko', exact: true })).toBeFocused();
    await page.getByRole('button', { name: 'Back to word index' }).press('Enter');
    await expect(page.getByRole('searchbox', { name: 'Find a word' })).toBeFocused();
  });

  test('Methodology preserves comparison and keyboard focus when reading source notes on a phone', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('./notebook/?view=method');
    const method = page.getByRole('region', { name: 'How to read the evidence' });
    const documented = method.locator('summary').filter({ hasText: 'Documented account' });
    const scholarship = method.locator('summary').filter({ hasText: 'Later scholarship' });
    const source = method.getByRole('button', { name: 'Read the source note for Later scholarship' });
    const preview = page.getByRole('dialog', { name: /Yam Houses, Marriage Politics/ });
    await expect(method.locator('details')).toHaveCount(6);
    await expect(method.locator('details[open]')).toHaveCount(0);
    await expect(method.getByText('What a fieldworker saw, measured or described.')).toBeVisible();
    await documented.press('Enter');
    await scholarship.press('Space');
    await expect(method.locator('details[open]')).toHaveCount(2);
    await expect(method.getByText('No Trobriand community review is implied.', { exact: false })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(2);
    await source.focus();
    const scrollBefore = await page.evaluate(() => scrollY);

    await source.press('Enter');
    await expect(preview.getByRole('button', { name: 'Close', exact: true })).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(source).toBeFocused();
    expect(await page.evaluate(() => scrollY)).toBe(scrollBefore);

    await source.press('Enter');
    await preview.getByRole('button', { name: 'Close', exact: true }).click();
    await expect(source).toBeFocused();

    await source.press('Enter');
    await preview.getByRole('button', { name: 'Open full source note' }).press('Enter');
    await expect(page.locator('#notebook-passage-p-ls-02')).toBeVisible();
    await page.getByRole('button', { name: 'Back to Methodology' }).press('Enter');
    await expect(method.locator('details[open]')).toHaveCount(2);
    await expect(source).toBeFocused();
    expect(await page.evaluate(() => scrollY)).toBe(scrollBefore);

    await page.goto('./notebook/?passage=p-ls-02');
    await expect(page.getByRole('button', { name: 'Back to source index' })).toBeVisible();
  });

  test('Methodology links open the cited source, subject and relationship', async ({ page }) => {
    await page.goto('./notebook/');
    await page.getByRole('button', { name: 'Methodology', exact: true }).click();
    const account = page.locator('.nb-methodology details').filter({ hasText: 'Documented account' });
    await account.locator('summary').click();
    await account.getByRole('button', { name: 'Read the source note for Documented account' }).click();
    await expect(page.getByRole('dialog', { name: /Harvest gifts and marriage/ })).toBeVisible();
    await page.keyboard.press('Escape');
    await account.getByRole('button', { name: 'Explore urigubu' }).click();
    await expect(page.getByRole('complementary', { name: /Ethnographic folio: Annual Harvest Gift/ })).toBeVisible();
    await page.getByRole('button', { name: 'Close entity folio' }).click();
    await account.getByRole('button', { name: 'Follow the harvest gift' }).click();
    await expect(page.getByRole('heading', { name: 'The Web of Relations' })).toBeVisible();
    await expect(page.getByRole('list', { name: 'Documented path steps' }).getByRole('listitem')).toHaveCount(1);
    await expect(page.getByRole('list', { name: 'Documented path steps' })).toContainText("provisions married sister's household");
  });

  test('Relations fits the linked map at 320px with reduced motion', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 844 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('./relations/?entity=urigubu&folio=0');
    const map = page.getByRole('group', { name: 'Interactive map of garden relationships' });
    await expect(page.getByRole('heading', { name: 'urigubu', exact: true })).toBeInViewport();
    await expect(map).toBeVisible();
    await expect(map.locator('[data-entity-id="urigubu"]')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByRole('list', { name: 'Documented path steps' })).toBeVisible();
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(2);
  });

  test('Turning Year desktop chronology table passes the axe audit', async ({ page }) => {
    await page.goto('./year/');
    await page.getByRole('button', { name: 'Chronology', exact: true }).click();
    await expect(page.getByRole('table', { name: 'Kiriwinian agricultural phases in documented sequence' })).toBeVisible();
    const results = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
    expect(results.violations.map((violation) => violation.id)).toEqual([]);
  });

  test('Turning Year chronology fits phones and exposes phase details to keyboard users', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 844 });
    await page.goto('./year/');
    await expect(page.getByRole('heading', { name: 'Kavatam & Pwakova', exact: true })).toBeInViewport();
    await page.getByRole('button', { name: 'Chronology', exact: true }).click();
    await expect(page.getByRole('table')).toHaveCount(0);
    const phases = page.getByRole('list', { name: 'Agricultural phases' });
    await expect(phases.getByRole('listitem')).toHaveCount(10);
    const kayaku = phases.getByRole('listitem').filter({
      has: page.getByRole('heading', { name: 'Kayaku', exact: true }),
    });
    await kayaku.getByText('Phase details for Kayaku', { exact: true }).press('Enter');
    await expect(kayaku.getByText('Agricultural labour', { exact: true })).toBeVisible();
    await kayaku.getByRole('button', { name: 'Select phase: Kayaku', exact: true }).click();
    await expect(kayaku).toHaveAttribute('aria-current', 'step');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
    const results = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
    expect(results.violations.map((violation) => violation.id)).toEqual([]);
  });

  test('all perspectives are reachable and keyboard focus stays inside the mobile folio', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 844 });
    await page.goto('./relations/');
    await page.locator('.top-nav__destination summary').press('Enter');
    const navigation = page.getByRole('navigation', { name: 'Contents' });
    await expect(navigation.getByRole('link')).toHaveCount(6);
    await expect(navigation.getByRole('link', { name: 'Notebook' })).toBeInViewport();
    await page.locator('.top-nav__destination summary').press('Escape');

    const trigger = page.getByRole('button', { name: 'Open folio' });
    await trigger.press('Enter');
    const folio = page.getByRole('dialog', { name: /Ethnographic folio/ });
    await expect(folio.getByRole('button', { name: 'Close entity folio' })).toBeFocused();
    await page.keyboard.press('Tab');
    expect(await page.evaluate(() => document.activeElement?.closest('.entity-folio-dialog') !== null)).toBe(true);
    await page.keyboard.press('Escape');
    await expect(folio).toHaveCount(0);
    await expect(trigger).toBeFocused();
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
    expect(secondTag).toBe('A');

    // Verify CSS media query reduced-motion applies cleanly
    const matchesReducedMotion = await page.evaluate(
      () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    );
    expect(matchesReducedMotion).toBe(true);

    monitor.assertClean('Keyboard & reduced motion');
  });
});
