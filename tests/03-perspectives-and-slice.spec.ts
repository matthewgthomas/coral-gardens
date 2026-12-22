import { test, expect } from '@playwright/test';
import { attachPageHealthMonitor } from './helpers/page-monitors';

test.describe('3. Complete Vertical Slice & All 6 Perspectives', () => {
  test('Enlarged yam to garden, harvest gift, source, and map layers', async ({ page }) => {
    const monitor = attachPageHealthMonitor(page);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('./', { waitUntil: 'networkidle' });
    await expect(page.getByRole('heading', { name: /Coral Gardens.*Their Magic/ })).toBeVisible();
    const subtitle = 'An interactive exploration of gardening in the Trobriand Islands';
    await expect(page.getByText(subtitle, { exact: true })).toBeVisible();
    await expect(page).toHaveTitle(`Coral Gardens & Their Magic — ${subtitle}`);
    await expect(page.getByRole('region', { name: 'Your trail' })).toHaveCount(0);
    await expect(page.getByRole('heading', { name: 'Taytu' })).toBeInViewport();
    const enter = page.getByRole('button', { name: 'Enter the garden' });
    await expect(enter).toBeInViewport();
    await enter.focus();
    await page.keyboard.press('Enter');
    await expect(page.locator('.vine-plate img')).toBeInViewport();
    await expect(page.getByRole('region', { name: 'Your trail' })).toHaveCount(0);
    const question = page.getByText('Where does the harvest go?', { exact: true });
    await question.focus();
    await page.keyboard.press('Enter');
    await page.getByRole('button', { name: 'Follow the urigubu gift' }).click();
    await expect(page).toHaveURL(/journey\/gift-transfer/);
    await expect(page.getByRole('heading', { name: 'A brother’s harvest gift' })).toBeVisible();
    await page.getByRole('button', { name: 'Read Malinowski’s account of the gift' }).click();
    await expect(page.locator('dialog[open]')).toContainText('1935');
    await page.keyboard.press('Escape');
    await page.getByRole('button', { name: 'Compare Malinowski and Weiner' }).click();
    await expect(page.getByRole('region', { name: 'Who receives the harvest?' }).getByRole('heading', { name: /Annette.*Weiner/ })).toBeVisible();
    await page.locator('.top-nav__destination summary').click();
    await page.getByRole('navigation', { name: 'Contents' }).getByRole('link', { name: 'Garden', exact: true }).click();
    await page.getByRole('button', { name: 'Map options' }).click();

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

    monitor.assertClean('Arrival -> Garden -> First Discovery -> Layers');
  });

  test('The Turning Year phase picker, wheel, and browser history stay in sync', async ({ page }) => {
    await page.goto('./year/');

    await expect(page.getByRole('heading', { name: 'The Turning Year' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Vakuta & Sinaketa', exact: true })).toBeVisible();
    const phasePicker = page.getByLabel('Agricultural phase', { exact: true });
    await expect(phasePicker.locator('option')).toHaveCount(10);
    await expect(phasePicker).toHaveValue('phase-kavatam-pwakova');
    await page.getByRole('button', { name: 'Next phase', exact: true }).click();
    await expect(phasePicker).toHaveValue('phase-kamkokola-growth');
    await expect(page).toHaveURL(/\?season=phase-kamkokola-growth$/);
    await page.goBack();
    await expect(phasePicker).toHaveValue('phase-kavatam-pwakova');

    await phasePicker.selectOption('phase-vilamalia-milamala');
    await page.getByRole('button', { name: 'Next phase', exact: true }).click();
    await expect(phasePicker).toHaveValue('phase-kayaku');
    await page.getByRole('button', { name: 'Previous phase', exact: true }).click();
    await expect(phasePicker).toHaveValue('phase-vilamalia-milamala');
    const wheel = page.getByRole('group', { name: 'Kiriwinian agricultural calendar wheel' });
    await expect(wheel.locator('[tabindex="0"]')).toHaveCount(1);
    await wheel.getByRole('button', { name: /^Phase 10:/ }).press('ArrowRight');
    await expect(wheel.getByRole('button', { name: /^Phase 1:/ })).toBeFocused();
    await expect(phasePicker).toHaveValue('phase-kayaku');
    await wheel.getByRole('button', { name: /^Phase 1:/ }).press('End');
    await expect(phasePicker).toHaveValue('phase-vilamalia-milamala');
  });

  test('The Turning Year shares phase selection and rhythm filters across views', async ({ page }) => {
    await page.goto('./year/');
    const wheel = page.getByRole('group', { name: 'Kiriwinian agricultural calendar wheel' });

    const rhythms = page.getByRole('group', { name: 'Rhythms on the wheel' });
    await expect(rhythms.getByRole('button')).toHaveCount(5);
    await rhythms.getByRole('button', { name: 'Ecology' }).click();
    await expect(rhythms.getByRole('button', { name: 'Ecology' })).toHaveAttribute('aria-pressed', 'false');
    await expect(wheel.locator('[data-rhythm="ecological"]')).toHaveCount(0);

    await page.getByRole('button', { name: 'Chronology', exact: true }).click();
    await expect(page.getByRole('columnheader', { name: 'Ecological processes' })).toHaveCount(0);
    await page.getByRole('button', { name: 'Show all rhythms', exact: true }).click();
    await expect(page.getByRole('columnheader', { name: 'Ecological processes' })).toBeVisible();
    await page.getByRole('button', { name: 'Hide all rhythms', exact: true }).click();
    await expect(page.getByRole('columnheader')).toHaveCount(4);
    await page.getByRole('button', { name: 'Select phase: Sopu & Kali', exact: true }).click();
    await page.getByRole('button', { name: 'Wheel', exact: true }).click();
    await expect(page.getByLabel('Agricultural phase', { exact: true })).toHaveValue('phase-sopu-kali');
    await expect(page.getByRole('heading', { name: 'Sopu & Kali', exact: true })).toBeVisible();
    await expect(wheel.locator('[data-rhythm]')).toHaveCount(0);
    await expect(page.getByText('All rhythms are hidden.', { exact: false })).toBeVisible();
    await page.getByRole('button', { name: 'Show all rhythms', exact: true }).click();
    await expect(wheel.locator('[data-rhythm]')).toHaveCount(5);
  });

  test('The Turning Year opens the Living Garden at the deep-linked season', async ({ page }) => {
    const monitor = attachPageHealthMonitor(page);
    await page.goto('./year/?season=phase-sopu-kali');
    await expect(page.getByLabel('Agricultural phase', { exact: true })).toHaveValue('phase-sopu-kali');
    await page.getByRole('button', { name: 'See this phase in the Living Garden' }).click();
    await expect(page).toHaveURL(/\/coral-gardens\/garden\/\?season=phase-sopu-kali$/);
    await page.getByRole('button', { name: 'Map options', exact: true }).click();
    await expect(page.locator('#cg-garden-season-select')).toHaveValue('phase-sopu-kali');

    monitor.assertClean('Turning Year & Garden season sync');
  });

  test('The Turning Year keeps its entity, evidence, and Yam Journey links', async ({ page }) => {
    await page.goto('./year/?season=phase-kousisuwa');
    await page.getByRole('button', { name: /^Read source notes for/ }).first().click();
    await expect(page.getByRole('dialog').getByRole('heading', { name: 'Paraphrase', exact: true })).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toHaveCount(0);
    const main = page.getByRole('main');
    const mainWidth = await main.evaluate(element => element.getBoundingClientRect().width);
    await page.getByRole('button', { name: 'Vakuta & Sinaketa', exact: true }).click();
    const folio = page.locator('aside.entity-folio');
    await expect(folio).toContainText('Vakuta');
    expect(await main.evaluate(element => element.getBoundingClientRect().width)).toBe(mainWidth);

    await page.goto('./year/?season=phase-kousisuwa');
    await page.getByRole('button', { name: 'Follow this stage in the Yam Journey' }).click();
    await expect(page).toHaveURL(/\/coral-gardens\/journey\/harvest\//);
    await expect(page.getByRole('heading', { name: 'What makes a yam valuable?', exact: true })).toBeVisible();
  });

  test('The Journey of a Yam: all 7 stages, Stage 5 branching pathways, and each stage’s sources', async ({
    page,
  }) => {
    const monitor = attachPageHealthMonitor(page);
    await page.goto('./journey/', { waitUntil: 'networkidle' });

    await expect(page.getByRole('heading', { name: 'The Journey of a Yam' })).toBeVisible();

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

    await page.getByRole('button', { name: /Inspect source passage/i }).first().click();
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

    const scope = page.getByRole('button', { name: 'Two steps out' });
    await scope.click();
    await page.getByText('Filters', { exact: true }).click();
    await page.getByLabel('Relationship type').selectOption('is_disputed_by');
    await expect(page.getByText('No direct connections match these filters.')).toBeVisible();
    await page.getByRole('button', { name: 'Clear filters', exact: true }).click();
    await expect(scope).toHaveAttribute('aria-pressed', 'true');
    const directConnection = page.getByText('taytu grown in named garden plot baleko', { exact: true });
    await directConnection.click();
    await expect(page.getByRole('button', { name: 'Focus on baleko' })).toBeVisible();

    await page.getByRole('button', { name: 'List', exact: true }).click();
    await page.getByLabel('Search concepts').fill('bwayma');
    await page.getByRole('list', { name: 'Concepts' }).getByRole('button', { name: /^bwayma/i }).click();
    await expect(page.getByRole('heading', { name: 'bwayma', exact: true })).toBeVisible();
    await expect(page).toHaveURL(/entity=bwayma.*folio=0/);
    await page.getByRole('button', { name: 'Map', exact: true }).click();
    await expect(page.locator('[data-entity-id="bwayma"]')).toHaveAttribute('aria-pressed', 'true');

    // Connect Two Things curated pair pathfinder
    const firstCuratedPair = page.locator('.cg-rel-pair-chip').first();
    await expect(firstCuratedPair).toBeVisible();
    await firstCuratedPair.click();

    await expect(page.locator('.cg-rel-filament-path-glow').first()).toBeVisible();
    const path = page.getByRole('list', { name: 'Documented path steps' });
    await expect(path).toBeVisible();
    await path.getByRole('button', { name: /Read source/i }).first().click();
    await expect(page.locator('dialog[open]')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator('.cg-rel-caution-box').first()).toContainText(
      /documented ethnographic associations/i,
    );

    await page.getByLabel('From', { exact: true }).selectOption('taytu');
    await page.getByLabel('To', { exact: true }).selectOption('taytu');
    await page.getByRole('button', { name: 'Find path', exact: true }).click();
    await expect(page.getByText('Choose two different concepts.', { exact: true })).toBeVisible();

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
    const index = page.getByRole('list', { name: 'Word index' });
    expect(await index.getByRole('listitem').count()).toBeGreaterThanOrEqual(25);
    await page.getByLabel('Find a word').fill('uligubu');
    await expect(index.getByRole('button').first()).toContainText('urigubu');
    await expect(page.getByRole('heading', { name: 'taytu', exact: true })).toBeVisible();
    await index.getByRole('button', { name: /^urigubu/i }).click();
    await expect(page.getByRole('heading', { name: 'urigubu', exact: true })).toBeVisible();
    await expect(page).toHaveURL(/\/words\/\?entity=urigubu&folio=0/);
    await page.getByLabel('Find a word').fill('no-matching-word');
    await expect(page.getByRole('status')).toContainText('No words match');
    await expect(page.getByRole('heading', { name: 'urigubu', exact: true })).toBeVisible();
    await page.getByRole('button', { name: 'Show all words' }).click();
    await expect(page.locator('body')).toContainText(/Why a single English word falls short/i);

    // Tab 2: Words in Context
    await page.getByRole('tab', { name: /Words in Context/i }).click();
    const placeChoices = page.getByRole('group', { name: 'Places in the transect' });
    await placeChoices.getByRole('button', { name: 'odila', exact: true }).press('Enter');
    const context = page.getByRole('article', { name: 'Context of use for odila' });
    await context.getByRole('button', { name: 'Read lexicon entry' }).click();
    const odila = page.getByRole('heading', { name: 'odila', exact: true });
    await expect(odila).toBeFocused();
    await page.goBack();
    await expect(page.getByRole('article', { name: 'Context of use for odila' })).toBeVisible();

    // Tab 3: The Ethnography of Magic (with non-reproduction ethics note)
    await page.getByRole('tab', { name: /The Ethnography of Magic/i }).click();
    const magicText = await page.locator('body').innerText();
    expect(magicText).toMatch(/towosi|megwa|context of situation/i);
    expect(magicText).toMatch(/Tambiah|Weiner/i);
    expect(magicText).toMatch(/restricted|formula|permission|executable/i);

    await page.getByRole('button', { name: 'Read about baloma' }).click();
    await expect(page.getByRole('heading', { name: 'baloma', exact: true })).toBeFocused();
    await expect(page.getByRole('article', { name: 'baloma', exact: true })).toContainText('Spirit of a deceased person');
    await page.getByLabel('Find a word').fill('balom');
    await expect(index.getByRole('button').first()).toContainText('baloma');

    monitor.assertClean('Words and Worlds');
  });

  test('keeps a shared harvest pathway and links a citation to its exact term', async ({ page }) => {
    await page.goto('./journey/gift-transfer/');
    const choices = page.getByRole('group', { name: 'Documented yam transfer pathways' });
    await choices.getByRole('button', { name: /chief/i }).click();
    await expect(page).toHaveURL(/branch=branch-chiefly-tribute/);
    await page.reload();
    await expect(choices.getByRole('button', { name: /chief/i })).toHaveAttribute('aria-pressed', 'true');
    await page.getByRole('button', { name: 'Follow the basket into a storehouse' }).click();
    await expect(page).toHaveURL(/yam-house.*branch=branch-chiefly-tribute/);
    await expect(page.getByText('The Tabalu chief’s central storehouse', { exact: true })).toBeVisible();

    await page.goto('./notebook/?passage=p-v1-12');
    const citation = page.locator('#notebook-passage-p-v1-12');
    await expect(citation.getByText('Paraphrase', { exact: true })).toBeVisible();
    await citation.locator('[aria-label="Attested Kilivila terms"]').getByRole('button', { name: 'urigubu' }).click();
    await expect(page.getByRole('heading', { name: 'urigubu', exact: true })).toBeVisible();
    await expect(page.locator('.entity-folio')).toHaveCount(0);
  });

  test('restores the default Garden phase and layers on Back', async ({ page }) => {
    await page.goto('./garden/?view=map');
    await page.getByRole('button', { name: 'Map options' }).click();
    const season = page.locator('#cg-garden-season-select');
    const land = page.getByRole('group', { name: /Toggle layers/ }).getByRole('button', { name: 'Land', exact: true });
    await season.selectOption('phase-kousisuwa');
    await land.click();
    await expect(page).toHaveURL(/layers=land/);
    await page.goBack();
    await expect(land).toHaveAttribute('aria-pressed', 'false');
    await page.goBack();
    await expect(season).toHaveValue('phase-kavatam-pwakova');
  });

  test('opens legacy shared links and discards recorded stops while keeping garden progress', async ({ page }) => {
    const storageKey = 'coral-gardens:discovery-v1';
    const progress = { firstDiscoveryCompleted: true, wholeGardenOpened: true };
    const previousStop = '/coral-gardens/words/?entity=taytu';
    await page.addInitScript(({ storageKey, progress, previousStop }) => {
      localStorage.setItem(storageKey, JSON.stringify({
        ...progress,
        discoveredEntityIds: ['taytu'],
        breadcrumbs: [{ entityId: 'taytu', perspective: 'words' }],
        recentStops: [previousStop],
      }));
    }, { storageKey, progress, previousStop });

    await page.goto(`./garden/?stop=${encodeURIComponent(previousStop)}`);
    const mapOptions = page.getByRole('button', { name: 'Map options' });
    await expect(mapOptions).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Shared trail' })).toHaveCount(0);
    await mapOptions.click();
    await page.locator('#cg-garden-season-select').selectOption('phase-kousisuwa');
    await expect(page).toHaveURL(/\/garden\/\?season=phase-kousisuwa$/);
    await expect.poll(() => page.evaluate(key => JSON.parse(localStorage.getItem(key) ?? 'null'), storageKey))
      .toEqual(progress);
  });

  test('Liku and veyola open as independent lexicon headwords', async ({ page }) => {
    await page.goto('./words/');
    const index = page.getByRole('list', { name: 'Word index' });
    await page.getByLabel('Find a word').fill('liku');
    await expect(index.getByRole('button').first()).toHaveAccessibleName(/^liku\b/i);
    await index.getByRole('button').first().click();
    await expect(page.getByRole('heading', { name: 'liku', exact: true })).toBeVisible();
    await expect(page).toHaveURL(/entity=liku/);

    await page.getByRole('button', { name: /Read source, Ralph Stanley Lawton/ }).click();
    const reading = page.getByRole('dialog');
    await expect(reading.getByRole('link', { name: 'Open the source record' })).toHaveAttribute('href', /\/383\.html$/);
    await reading.getByRole('button', { name: 'liku', exact: true }).click();
    await expect(reading).toBeHidden();

    await page.getByRole('button', { name: 'Search Coral Gardens' }).click();
    await page.getByRole('dialog').getByRole('button', { name: 'Kilivila Lexicon' }).click();
    await page.locator('#atlas-global-search-input').fill('veyola');
    await page.getByRole('list', { name: 'Search results' }).getByRole('button', { name: /^veyola\b/i }).click();
    await expect(page.getByRole('heading', { name: 'veyola', exact: true })).toBeVisible();
    await expect(page).toHaveURL(/entity=veyola/);
    await expect(page.getByRole('button', { name: /Read source, Warren Shapiro/ })).toBeVisible();
  });

  test('The Field Notebook (Source Passages + 6 Layers of Interpretation) & Global Search (/ and Cmd+K)', async ({
    page,
  }) => {
    const monitor = attachPageHealthMonitor(page);
    await page.goto('./notebook/', { waitUntil: 'networkidle' });

    await expect(page.getByRole('heading', { name: 'The Field Notebook' })).toBeVisible();
    await page.getByRole('button',{name:'Methodology'}).click();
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
