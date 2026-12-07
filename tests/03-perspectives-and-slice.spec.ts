import { test, expect } from '@playwright/test';
import { attachPageHealthMonitor } from './helpers/page-monitors';

test.describe('3. Complete Vertical Slice & All 6 Perspectives', () => {
  test('Arrival Hero -> About framing -> Enter garden -> First Discovery (taytu & glowing thread) -> Combinable Layers -> Discovery Root Map', async ({
    page,
  }) => {
    const monitor = attachPageHealthMonitor(page);
    await page.goto('./', { waitUntil: 'networkidle' });

    // Arrival Hero checks (SPEC Section 7)
    await expect(
      page.getByRole('heading', { name: /Coral Gardens\s*&\s*Their Magic/i }),
    ).toBeVisible();
    await expect(page.getByText(/Every garden contains a world\./i)).toBeVisible();
    await expect(page.getByText(/Illustrative Reconstruction/i).first()).toBeVisible();

    // Secondary CTA: About this world (historical/colonial framing)
    await page.getByRole('button', { name: /About this world/i }).click();
    const openDialog = page.locator('dialog[open]');
    await expect(openDialog).toBeVisible();
    await expect(openDialog).toContainText(/1915|1935|Malinowski/i);
    await page.keyboard.press('Escape');
    await expect(openDialog).toBeHidden();

    // Primary CTA: Enter the garden
    await page.getByRole('button', { name: /Enter the garden/i }).click();
    await expect(page).toHaveURL(/\/coral-gardens\/garden\//);

    // Optional ambient sound must be strictly OFF by default (SPEC 5.6)
    const soundBtn = page.getByRole('button', {
      name: /ambient lagoon water soundscape/i,
    });
    await expect(soundBtn).toHaveAttribute('aria-pressed', 'false');

    // First Discovery Step 1 -> select taytu yam
    await expect(page.getByText(/First Discovery · Step 1 of 2/i)).toBeVisible();
    await page.getByRole('button', { name: /Select taytu yam/i }).click();

    // Verify EntitySheet folio opens for taytu & Step 2 glowing threads appear
    const folio = page.locator('aside.entity-folio');
    await expect(folio).toBeVisible();
    await expect(folio).toContainText(/taytu/i);
    await expect(page.getByText(/First Discovery · Step 2 of 2/i)).toBeVisible();

    // Follow a glowing relationship thread from taytu
    const firstThreadChip = page.locator('.cg-fd-thread-chip').first();
    await expect(firstThreadChip).toBeVisible();
    await firstThreadChip.click();

    // Close entity folio to inspect garden layers unobstructed
    await page.getByRole('button', { name: /Close entity folio/i }).click();

    // Combinable Layers of Meaning: Land + People, then Growth + Magic (SPEC 8.3)
    const layersGroup = page.getByRole('group', { name: /Toggle layers of meaning/i });
    const clearBtn = page.getByRole('button', { name: /Clear layers/i });
    if (await clearBtn.isVisible()) {
      await clearBtn.click();
    }

    const landBtn = layersGroup.getByRole('button', { name: 'Land', exact: true });
    const peopleBtn = layersGroup.getByRole('button', { name: 'People', exact: true });
    await landBtn.click();
    await peopleBtn.click();
    await expect(landBtn).toHaveAttribute('aria-pressed', 'true');
    await expect(peopleBtn).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('.cg-layer-synthesis')).toContainText(/Land|People|tenure|kinship/i);

    await page.getByRole('button', { name: /Clear layers/i }).click();
    const growthBtn = layersGroup.getByRole('button', { name: 'Growth', exact: true });
    const magicBtn = layersGroup.getByRole('button', { name: 'Magic', exact: true });
    await growthBtn.click();
    await magicBtn.click();
    await expect(growthBtn).toHaveAttribute('aria-pressed', 'true');
    await expect(magicBtn).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('.cg-layer-synthesis')).toContainText(/Growth|Magic|ritual|towosi/i);

    // Discovery Root Map in corner persisted via localStorage (SPEC 8.5)
    const storageDump = await page.evaluate(() => JSON.stringify(window.localStorage));
    expect(storageDump).toContain('taytu');

    const rootMapRegion = page.getByRole('region', { name: /Personal discovery root map/i });
    await rootMapRegion.locator('.discovery-map__trigger').click();
    await expect(rootMapRegion.getByRole('heading', { name: /Your Coral & Root Map/i })).toBeVisible();
    await rootMapRegion
      .getByRole('button', { name: /Return to taytu/i })
      .first()
      .click();
    await expect(page.locator('aside.entity-folio')).toContainText(/taytu/i);

    monitor.assertClean('Arrival -> Garden -> First Discovery -> Layers -> Root Map');
  });

  test('The Turning Year: Kiriwinian agricultural wheel, 5 temporal rhythms, regional variation, and season sync back to Garden', async ({
    page,
  }) => {
    const monitor = attachPageHealthMonitor(page);
    await page.goto('./year/', { waitUntil: 'networkidle' });

    await expect(page.getByRole('heading', { name: 'The Turning Year' })).toBeVisible();
    const yearText = await page.locator('body').innerText();
    expect(yearText).toMatch(/Kayaku|Yowota|Sopu|Kousisuwa|Milamala/i);
    expect(yearText).toMatch(/Vakuta|Sinaketa/i);

    // Verify all 5 temporal rhythm toggles work
    const rhythmGroup = page.getByRole('group', { name: /Toggle individual temporal rhythms/i });
    const rhythmButtons = rhythmGroup.locator('button');
    expect(await rhythmButtons.count()).toBe(5);
    await rhythmButtons.first().click();
    await expect(rhythmButtons.first()).toHaveAttribute('aria-pressed', 'false');
    await rhythmButtons.first().click();
    await expect(rhythmButtons.first()).toHaveAttribute('aria-pressed', 'true');

    // Advance to next agricultural phase & synchronize back to Living Garden
    const beforeSelectValue = await page.locator('#ty-active-phase-heading').innerText();
    await page.getByRole('button', { name: /Select next agricultural phase/i }).click();
    const afterSelectValue = await page.locator('#ty-active-phase-heading').innerText();
    expect(afterSelectValue).not.toBe(beforeSelectValue);

    await page.locator('.ty-garden-cta').click();
    await expect(page).toHaveURL(/\/coral-gardens\/garden\//);
    const selectedOptionText = await page
      .locator('#cg-garden-season-select option:checked')
      .innerText();
    expect(selectedOptionText.toLowerCase()).toContain(
      afterSelectValue.trim().toLowerCase(),
    );

    monitor.assertClean('Turning Year & Garden season sync');
  });

  test('The Journey of a Yam: all 7 stages, Stage 5 branching pathways, and complete 8-stop Vertical Slice trail', async ({
    page,
  }) => {
    const monitor = attachPageHealthMonitor(page);
    await page.goto('./journey/', { waitUntil: 'networkidle' });

    await expect(page.getByRole('heading', { name: 'The Journey of a Yam' })).toBeVisible();

    // Verify 8-stop Vertical Slice trail (Yam -> Garden plot -> Cultivation -> Agricultural calendar -> Social obligation -> Recipient -> Yam house -> Source passage)
    const sliceStops = page.getByRole('list', { name: /Vertical slice pathway stops/i });
    await expect(sliceStops).toBeVisible();
    for (const stopLabel of [
      'Yam',
      'Garden plot',
      'Cultivation',
      'Agricultural calendar',
      'Social obligation',
      'Recipient',
      'Yam house',
      'Source passage',
    ]) {
      await expect(sliceStops).toContainText(stopLabel);
    }

    // Step through all 7 stages
    const stageNav = page.getByRole('navigation', { name: /Stages in The Journey of a Yam/i });
    const stageButtons = stageNav.locator('button.yj-stage-tab');
    expect(await stageButtons.count()).toBe(7);

    for (let i = 0; i < 7; i++) {
      await stageButtons.nth(i).click();
      await expect(stageButtons.nth(i)).toHaveAttribute('aria-current', 'step');
      if (i === 4) {
        // Stage 5 transfer branching pathways
        const stageBody = await page.locator('body').innerText();
        expect(stageBody).toMatch(/urigubu/i);
        expect(stageBody).toMatch(/taytumwala|guyau|chief|yagogu/i);
      }
    }

    // Activate Stop 8 (Source passage) on Vertical Slice trail and open source citation modal
    await sliceStops.getByRole('button', { name: /Source passage/i }).click();
    await page.getByRole('button', { name: /Inspect source passage/i }).click();
    const passageModal = page.locator('dialog[open]');
    await expect(passageModal).toBeVisible();
    await expect(passageModal).toContainText(/1935|Malinowski/i);
    await page.keyboard.press('Escape');

    monitor.assertClean('Journey of a Yam & Vertical Slice');
  });

  test('The Web of Relations: organic coral graph, Connect Two Things pathfinder, and Compare Two Concepts', async ({
    page,
  }) => {
    const monitor = attachPageHealthMonitor(page);
    await page.goto('./relations/', { waitUntil: 'networkidle' });

    await expect(page.getByRole('heading', { name: 'The Web of Relations' })).toBeVisible();
    await expect(page.locator('svg.cg-rel-svg')).toBeVisible();

    // Connect Two Things curated pair pathfinder
    const firstCuratedPair = page.locator('.cg-rel-pair-chip').first();
    await expect(firstCuratedPair).toBeVisible();
    await firstCuratedPair.click();

    await expect(page.locator('.cg-rel-filament-path-glow').first()).toBeVisible();
    await expect(page.getByRole('list', { name: /Documented path steps/i })).toBeVisible();
    await expect(page.locator('.cg-rel-caution-box').first()).toContainText(
      /documented ethnographic associations/i,
    );

    // Compare Two Concepts tab
    await page.getByRole('tab', { name: /Compare Two Concepts/i }).click();
    await expect(page.getByLabel(/Concept A/i)).toBeVisible();
    await expect(page.getByLabel(/Concept B/i)).toBeVisible();

    monitor.assertClean('Web of Relations');
  });

  test('Words and Worlds: Garden Lexicon, Words in Context, and Ethnography of Magic', async ({
    page,
  }) => {
    const monitor = attachPageHealthMonitor(page);
    await page.goto('./words/', { waitUntil: 'networkidle' });

    await expect(page.getByRole('heading', { name: 'Words and Worlds' })).toBeVisible();
    expect(await page.locator('article.cg-words-lex-card').count()).toBeGreaterThanOrEqual(25);
    await expect(page.locator('body')).toContainText(/Why a single English word falls short/i);

    // Tab 2: Words in Context
    await page.getByRole('tab', { name: /Words in Context/i }).click();
    await expect(page.locator('body')).toContainText(/baleko/i);
    await expect(page.locator('body')).toContainText(/bwayma/i);

    // Tab 3: The Ethnography of Magic (with non-reproduction ethics note)
    await page.getByRole('tab', { name: /The Ethnography of Magic/i }).click();
    const magicText = await page.locator('body').innerText();
    expect(magicText).toMatch(/towosi|megwa|context of situation/i);
    expect(magicText).toMatch(/Tambiah|Weiner/i);
    expect(magicText).toMatch(/restricted|formula|permission|executable/i);

    monitor.assertClean('Words and Worlds');
  });

  test('The Field Notebook (Source Passages + 6 Layers of Interpretation) & Global Search (/ and Cmd+K)', async ({
    page,
  }) => {
    const monitor = attachPageHealthMonitor(page);
    await page.goto('./notebook/', { waitUntil: 'networkidle' });

    await expect(page.getByRole('heading', { name: 'The Field Notebook' })).toBeVisible();
    const nbText = await page.locator('body').innerText();
    for (const cat of [
      'Documented account',
      'Reported knowledge',
      "Malinowski's interpretation",
      'Later scholarship',
      'Illustrative reconstruction',
      'Uncertainty',
    ]) {
      expect(nbText).toContain(cat);
    }
    expect(nbText).toMatch(/1935/);

    // Global Search via '/' keyboard shortcut
    await page.keyboard.press('/');
    const searchDialog = page.locator('dialog[open]');
    await expect(searchDialog).toBeVisible();
    const searchInput = page.locator('#atlas-global-search-input');

    // Kilivila search
    await searchInput.fill('kamkokola');
    await expect(searchDialog.locator('.search-dialog__results')).toContainText(/kamkokola/i);

    // English & later scholarship search
    await searchInput.fill('Weiner');
    await expect(searchDialog.locator('.search-dialog__results')).toContainText(/Weiner|doba/i);

    await page.keyboard.press('Escape');
    await expect(searchDialog).toBeHidden();

    // Global Search via Cmd+K / Ctrl+K
    await page.keyboard.press('Meta+k');
    await expect(searchDialog).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(searchDialog).toBeHidden();

    monitor.assertClean('Field Notebook & Global Search');
  });
});
