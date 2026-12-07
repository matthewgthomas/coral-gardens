import fs from 'node:fs';
import path from 'node:path';
import { test, expect } from '@playwright/test';
import { attachPageHealthMonitor } from './helpers/page-monitors';

const DEEP_LINK_ROUTES = [
  '/coral-gardens/',
  '/coral-gardens/garden/',
  '/coral-gardens/year/',
  '/coral-gardens/journey/',
  '/coral-gardens/relations/',
  '/coral-gardens/words/',
  '/coral-gardens/notebook/',
  '/coral-gardens/entity/taytu/',
];

test.describe('2. GitHub Pages Subpath Build & Deep Linking (/coral-gardens/)', () => {
  test('prerendered static artifacts and GitHub Pages deploy workflow exist', () => {
    const root = process.cwd();
    const distDir = path.join(root, 'dist');
    expect(fs.existsSync(path.join(distDir, 'index.html'))).toBe(true);
    expect(fs.existsSync(path.join(distDir, '404.html'))).toBe(true);
    expect(fs.existsSync(path.join(distDir, 'garden', 'index.html'))).toBe(true);
    expect(fs.existsSync(path.join(distDir, 'year', 'index.html'))).toBe(true);
    expect(fs.existsSync(path.join(distDir, 'journey', 'index.html'))).toBe(true);
    expect(fs.existsSync(path.join(distDir, 'relations', 'index.html'))).toBe(true);
    expect(fs.existsSync(path.join(distDir, 'words', 'index.html'))).toBe(true);
    expect(fs.existsSync(path.join(distDir, 'notebook', 'index.html'))).toBe(true);
    expect(fs.existsSync(path.join(distDir, 'entity', 'taytu', 'index.html'))).toBe(true);

    const workflowPath = path.join(root, '.github', 'workflows', 'deploy.yml');
    expect(fs.existsSync(workflowPath), 'GitHub Pages deploy.yml must exist').toBe(true);
    const workflowYaml = fs.readFileSync(workflowPath, 'utf8');
    expect(workflowYaml).toContain('BASE_URL');
  });

  for (const route of DEEP_LINK_ROUTES) {
    test(`direct HTTP 200 deep link load with zero broken assets or console errors: ${route}`, async ({
      page,
      baseURL,
    }) => {
      const monitor = attachPageHealthMonitor(page);
      const origin = new URL(baseURL || 'http://127.0.0.1:4179/coral-gardens/').origin;
      const response = await page.goto(`${origin}${route}`, { waitUntil: 'networkidle' });

      expect(response, `Null response for ${route}`).not.toBeNull();
      expect(response!.status(), `Expected HTTP 200 for ${route}`).toBe(200);
      expect(page.url()).toContain(route);

      // Verify root app mounted with meaningful content
      const bodyText = await page.locator('body').innerText();
      expect(bodyText.trim().length).toBeGreaterThan(80);

      monitor.assertClean(route);
    });
  }

  test('predictable browser Back and Forward history navigation across subpath routes', async ({
    page,
    baseURL,
  }) => {
    const monitor = attachPageHealthMonitor(page);
    const origin = new URL(baseURL || 'http://127.0.0.1:4179/coral-gardens/').origin;

    await page.goto(`${origin}/coral-gardens/garden/`, { waitUntil: 'networkidle' });
    await expect(page).toHaveURL(/\/coral-gardens\/garden\//);

    const topPerspectivesNav = page.getByRole('navigation', { name: 'Atlas perspectives' });

    // Navigate via persistent top navigation to Year, then Relations, then Words
    await topPerspectivesNav.getByRole('button', { name: 'Year', exact: true }).click();
    await expect(page).toHaveURL(/\/coral-gardens\/year\//);

    await topPerspectivesNav.getByRole('button', { name: 'Relations', exact: true }).click();
    await expect(page).toHaveURL(/\/coral-gardens\/relations\//);

    await topPerspectivesNav.getByRole('button', { name: 'Words', exact: true }).click();
    await expect(page).toHaveURL(/\/coral-gardens\/words\//);

    // Browser Back -> Relations
    await page.goBack();
    await expect(page).toHaveURL(/\/coral-gardens\/relations\//);

    // Browser Back -> Year
    await page.goBack();
    await expect(page).toHaveURL(/\/coral-gardens\/year\//);

    // Browser Back -> Garden
    await page.goBack();
    await expect(page).toHaveURL(/\/coral-gardens\/garden\//);

    // Browser Forward -> Year
    await page.goForward();
    await expect(page).toHaveURL(/\/coral-gardens\/year\//);

    monitor.assertClean('history back/forward');
  });
});
