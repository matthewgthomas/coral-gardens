import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { attachPageHealthMonitor } from './helpers/page-monitors';

test.use({ launchOptions: { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE, args: ['--enable-unsafe-swiftshader'] } });

test.describe('The Living Garden diorama', () => {
  test.describe.configure({ timeout: 150_000 });

  test('opens after the yam study and keeps atlas state across landscape views', async ({ page }) => {
    const monitor = attachPageHealthMonitor(page);
    const threeRequests: string[] = [];
    page.on('request', (request) => {
      if (/\/assets\/three-[^/]+\.js$/.test(request.url())) threeRequests.push(request.url());
    });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('./garden/');
    await expect(page.getByRole('heading', { name: 'Above and below ground' })).toBeVisible();
    expect(threeRequests).toHaveLength(0);

    await page.getByRole('button', { name: 'Whole garden', exact: true }).click();
    await expect(page.locator('.cg-garden-svg')).toBeVisible();
    expect(threeRequests).toHaveLength(0);
    await page.getByRole('button',{name:'3D garden'}).click();
    const diorama = page.locator('.garden-diorama[data-ready="true"]');
    await expect(diorama).toBeVisible({ timeout: 40_000 });
    expect(threeRequests.length).toBeGreaterThan(0);

    const taytu = diorama.locator('[data-hotspot-entity="taytu"]');
    await expect(taytu).toBeVisible();
    const startingPosition = await taytu.evaluate((marker) => marker.style.getPropertyValue('--anchor-x'));
    await diorama.getByLabel('Orbit the 3D garden').press('ArrowRight');
    await expect.poll(() => taytu.evaluate((marker) => marker.style.getPropertyValue('--anchor-x'))).not.toBe(startingPosition);
    await page.getByRole('button', { name: 'Yam plots', exact: true }).click();
    await expect(page.getByRole('button', { name: 'Yam plots', exact: true })).toHaveAttribute('aria-pressed', 'true');
    await expect(taytu).toBeVisible();

    await page.getByRole('button', { name: 'Map options', exact: true }).click();
    const season = page.locator('#cg-garden-season-select');
    await season.selectOption('phase-kousisuwa');
    await expect(diorama).toHaveAttribute('data-season', 'harvest');

    const layers = page.getByRole('group', { name: 'Toggle layers of meaning' });
    await layers.getByRole('button', { name: 'Magic', exact: true }).click();
    await layers.getByRole('button', { name: 'Growth', exact: true }).click();
    await expect(diorama.locator('[data-hotspot-entity="taytu"]')).toHaveAttribute('data-dimmed', 'false');
    await expect(diorama.locator('[data-hotspot-entity="composite-garden-map"]')).toHaveAttribute('data-dimmed', 'true');
    await taytu.press('Enter');
    await expect(page.locator('.entity-folio')).toContainText(/taytu/i);
    await expect(diorama.locator('.garden-diorama__thread[data-in-view="true"]').first()).toBeVisible();

    await page.getByRole('button', { name: 'Close entity folio', exact: true }).click();
    await page.getByRole('button', { name: 'Illustrated map', exact: true }).click();
    await expect(page.locator('.cg-garden-svg [data-hotspot-entity="taytu"]')).toHaveAttribute('aria-pressed', 'true');
    await expect(season).toHaveValue('phase-kousisuwa');
    await expect(layers.getByRole('button', { name: 'Growth', exact: true })).toHaveAttribute('aria-pressed', 'true');

    await page.goto('./garden/');
    await expect(page.locator('.cg-garden-svg')).toBeVisible();
    monitor.assertClean('The garden diorama and atlas controls');
  });

  test('keeps the 3D map accessible on a phone-sized viewport', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('./garden/?season=phase-kavatam-pwakova');
    await page.getByRole('button',{name:'3D garden'}).click();
    await expect(page.locator('.garden-diorama[data-ready="true"]')).toBeVisible({ timeout: 40_000 });
    const zones = page.getByRole('group', { name: 'Choose a place to explore' });
    const yamPlots = zones.getByRole('button', { name: 'Yam plots', exact: true });
    await expect(yamPlots).toBeInViewport();
    const [buttons, instructions, scene] = await page.locator('.garden-map').evaluate((map) =>
      ['.cg-zone-pills', '.garden-diorama__instructions', 'canvas'].map((selector) => {
        const { top, bottom } = map.querySelector(selector)!.getBoundingClientRect();
        return { top, bottom };
      }),
    );
    expect(buttons.bottom).toBeLessThanOrEqual(instructions.top);
    expect(instructions.bottom).toBeLessThanOrEqual(scene.top);
    await yamPlots.click();
    await expect(yamPlots).toHaveAttribute('aria-pressed', 'true');

    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(1);
    const audit = await new AxeBuilder({ page }).include('.garden-map')
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
    expect(audit.violations.map((violation) => violation.id)).toEqual([]);
  });

  test('uses the illustrated map when WebGL is disabled', async ({ page }) => {
    const monitor = attachPageHealthMonitor(page);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.addInitScript(() => {
      const prototype = HTMLCanvasElement.prototype;
      prototype.getContext = new Proxy(prototype.getContext, {
        apply(target, canvas, args) {
          return args[0] === 'webgl2' ? null : Reflect.apply(target, canvas, args);
        },
      });
    });
    await page.goto('./garden/?season=phase-kousisuwa');
    await page.getByRole('button',{name:'3D garden'}).click();
    await expect(page.getByText('3D is unavailable.', { exact: false })).toBeVisible();
    await expect(page.locator('.cg-garden-svg')).toBeVisible();
    await expect(page.locator('#cg-garden-season-select')).toHaveValue('phase-kousisuwa');
    await expect(page.getByRole('button', { name: 'Illustrated map', exact: true })).toHaveAttribute('aria-pressed', 'true');
    await page.getByRole('button', { name: 'Explore as text', exact: true }).click();
    await expect(page.getByRole('heading', { name: /Textual Landscape Explorer/i })).toBeVisible();
    monitor.assertClean('The illustrated map fallback');
  });

  test('falls back after the active context is lost', async ({ page }) => {
    await page.goto('./garden/?season=phase-sopu-kali');
    await page.getByRole('button',{name:'3D garden'}).click();
    const canvas = page.locator('.garden-diorama[data-ready="true"] canvas');
    await expect(canvas).toBeVisible({ timeout: 40_000 });
    const contextLost = await canvas.evaluate((element: HTMLCanvasElement) => {
      const extension = element.getContext('webgl2')?.getExtension('WEBGL_lose_context');
      extension?.loseContext();
      return Boolean(extension);
    });
    expect(contextLost).toBe(true);
    await expect(page.locator('.cg-garden-svg')).toBeVisible();
    await expect(page.locator('#cg-garden-season-select')).toHaveValue('phase-sopu-kali');
  });
});
