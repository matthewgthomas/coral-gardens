import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import path from 'node:path';

async function capture(page: Page, name: string) {
  if (!process.env.SCREENSHOT_OUT_DIR) return;
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({path:path.join(process.env.SCREENSHOT_OUT_DIR, name + '.png')});
}

test('the selected gift connects all six views and each link survives reload', async ({page}) => {
  await page.goto('./journey/gift-transfer/?entity=urigubu&folio=0');
  const views = page.getByRole('navigation',{name:'Contents'});
  for (const name of ['Garden','Relations','Words','Year','Notebook','Journey']) {
    await views.getByRole('link',{name,exact:true}).click();
    await page.reload();
    await expect(page.locator('.subject-line i')).toHaveText('urigubu');
    await expect(page.locator('.entity-folio')).toHaveCount(0);
    if (name === 'Garden') {
      await expect(page.locator('.garden-landmark h3')).toHaveText('urigubu');
      await expect(page.locator('[data-hotspot-entity="bwayma"]')).toHaveAttribute('aria-pressed','true');
    }
    if (name === 'Year') await expect(page.locator('#ty-phase-picker')).toHaveValue('phase-urigubu-bwayma');
    if (name === 'Notebook') await expect(page.getByRole('heading',{name:'Sources for urigubu'})).toBeVisible();
  }
  await expect(page).toHaveURL(/journey\/gift-transfer/);
  await page.getByRole('link',{name:/Clear subject/}).click();
  await expect(page.locator('.subject-line')).toHaveCount(0);
});

test('the last chapter returns to the same yam and opens each connection', async ({page}) => {
  await page.goto('./');
  const image = await page.locator('.specimen-image img').getAttribute('src');
  await page.goto('./journey/consumption-feast/');
  await page.getByRole('button',{name:'Return to the yam'}).click();
  await expect(page.locator('.specimen-image img')).toHaveAttribute('src',image!);
  const links = page.getByRole('navigation',{name:'Seven connections'}).getByRole('link');
  await expect(links).toHaveCount(7);
  await capture(page,'return');
  for (let i=0;i<7;i++) {
    const term = await links.nth(i).locator('i').innerText();
    await links.nth(i).click();
    await expect(page.locator('.yj-stage-tab').nth(i)).toHaveAttribute('aria-current','step');
    await expect(page.locator('.thread-choices [aria-pressed=true] i')).toContainText(term);
    await page.goBack();
  }
});

test('folio garden links appear only for subjects with a landmark', async ({ page }) => {
  const find = page.getByRole('button', { name: 'Find in the garden', exact: true });
  for (const [entity, landmark] of [['uri', 'uri'], ['liku', 'bwayma'], ['veyola', null]]) {
    await page.goto(`./words/?entity=${entity}`);
    await expect(page.locator('.entity-folio')).toBeVisible();
    if (!landmark) {
      await expect(find).toHaveCount(0);
      continue;
    }
    await find.click();
    const marker = page.locator('.cg-garden-svg [data-hotspot-entity][aria-pressed="true"]');
    await expect(marker).toHaveAttribute('data-hotspot-entity', landmark);
    await expect(marker).toBeInViewport();
    expect(new URL(page.url()).searchParams.get('entity')).toBe(entity);
  }
});

test('the journey locates the chosen gift and keeps its season', async ({ page }) => {
  await page.goto('./journey/gift-transfer/');
  await page.getByText('Field notes and sources', { exact: true }).click();
  const find = page.getByRole('button', { name: 'Find it in the garden', exact: true });
  await page.getByRole('button', { name: 'Compare all pathways' }).click();
  await expect(find).toHaveCount(0);
  await page.getByRole('button', { name: 'Return to the gift' }).click();
  await page.locator('.thread-choices').getByRole('button', { name: /The chief’s storehouse/ }).click();
  await find.click();
  await expect(page.locator('.cg-garden-svg [data-hotspot-entity="bwayma"]'))
    .toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#cg-garden-season-select')).toHaveValue('phase-urigubu-bwayma');
  expect(new URL(page.url()).searchParams.get('entity')).toBe('guyau');
});

test('the lexicon locates taytu on the map on a first visit', async ({ page }) => {
  await page.goto('./words/');
  await page.getByRole('button', { name: 'View in the Garden', exact: true }).click();
  const marker = page.locator('.cg-garden-svg [data-hotspot-entity="taytu"]');
  await expect(marker).toHaveAttribute('aria-pressed', 'true');
  await expect(marker).toBeInViewport();
});

test('the index opens one source and keeps the reader’s search', async ({page}) => {
  await page.goto('./notebook/');
  await page.getByRole('button',{name:'Source index',exact:true}).click();
  const query = page.getByRole('searchbox',{name:'Search source notes'});
  await expect(page.locator('.source-links button')).toHaveCount(6);
  await query.fill('Sinaketa');
  await page.getByRole('button',{name:/Chapter X and Document VI/}).click();
  await expect(page.locator('article.source-reading')).toHaveCount(1);
  await expect(page.locator('article.source-reading')).toContainText('Vakuta');
  await page.goBack();
  await expect(query).toHaveValue('Sinaketa');
  await page.getByRole('button',{name:'Read together'}).click();
  await page.getByRole('button',{name:/Read the note on Appendix II/}).click();
  await expect(page.locator('article.source-reading')).toContainText('Confessions of Ignorance and Failure');
  await expect(page.locator('article.source-reading')).not.toContainText('pp. pp.');
});

test('the object comes first on a phone, with readable choices and citations',async ({page}) => {
  await page.setViewportSize({width:390,height:844});
  await page.emulateMedia({reducedMotion:'reduce'});
  for (const [name,route,selector] of [
    ['map','garden/?view=map','.cg-garden-svg'],
    ['wheel','year/','.ty-wheel-svg'],
    ['relations','relations/?entity=urigubu&folio=0','.cg-rel-svg'],
    ['gift','journey/gift-transfer/?entity=urigubu&folio=0','.thread-plate img'],
    ['feast','journey/consumption-feast/','.thread-plate img'],
    ['notebook','notebook/','.reading-pair'],
  ]) {
    await page.goto('./'+route);
    const figure = page.locator(selector);
    await expect(figure).toBeInViewport();
    await page.evaluate(() => document.fonts.ready);
    const top = (await figure.boundingBox())!.y;
    expect(top,name).toBeLessThan(name === 'map' ? 260 : 420);
    await capture(page,'phone-'+name);
  }
  await page.goto('./garden/?view=study&entity=taytu&folio=0');
  await page.getByRole('button',{name:'Where does the harvest go?'}).click();
  const paths = page.getByRole('group',{name:'Follow the harvest'});
  await paths.getByRole('button',{name:/taytumwala/}).click();
  await expect(paths.getByRole('button',{name:/taytumwala/})).toHaveAttribute('aria-pressed','true');
  const pathsDrawn = page.locator('.harvest-reading .thread-lines path');
  await expect(pathsDrawn.nth(1)).toHaveAttribute('data-current','true');
  await expect(pathsDrawn.nth(2)).toHaveAttribute('data-current','false');
  await expect(paths.getByRole('button',{name:/urigubu/})).toHaveAttribute('aria-pressed','false');
  await expect(paths.getByRole('button',{name:/taytumwala/}).locator('i')).toHaveCSS('color','rgb(153, 67, 37)');
  await expect(pathsDrawn.nth(1)).toHaveCSS('stroke','rgb(153, 67, 37)');
  await page.evaluate(() => new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
  await capture(page,'phone-harvest');
  await page.getByRole('button',{name:'Follow the household share'}).click();
  await expect(page.locator('.thread-choices [aria-pressed=true]')).toContainText('taytumwala');
  await page.getByRole('button',{name:'Inspect source passage'}).click();
  await expect(page.getByRole('dialog').getByRole('heading', { name: 'Paraphrase', exact: true })).toBeVisible();
  await capture(page,'phone-citation');
  const audit = await new AxeBuilder({ page }).withTags(['wcag2a','wcag2aa','wcag21aa']).analyze();
  expect(audit.violations.map(v => v.id)).toEqual([]);
});

test('a line in the garden opens the same two subjects in Relations', async ({page}) => {
  await page.goto('./garden/?view=map&entity=taytu&folio=0');
  const thread = page.locator('.cg-thread-group').first();
  await thread.press('Enter');
  await expect(page).toHaveURL(/relations\/.*entity=taytu.*related=/);
  const destination = new URL(page.url()).searchParams.get('related')!;
  await page.reload();
  await expect(page.locator('select[id$="-from"]')).toHaveValue('taytu');
  await expect(page.locator('select[id$="-to"]')).toHaveValue(destination);
  await expect(page.getByRole('list',{name:'Documented path steps'})).toBeVisible();
  await page.goBack();
  await expect(thread).toBeVisible();
});

test('global search opens the requested book and formats pages once', async ({page}) => {
  await page.goto('./');
  await page.getByRole('button',{name:'Search Coral Gardens'}).click();
  const input = page.locator('#atlas-global-search-input');
  await input.fill('Weiner');
  await expect(page.locator('.search-dialog__results')).not.toContainText('pp. pp.');
  await page.getByRole('button',{name:/Weiner.*1988.*The Trobrianders of Papua New Guinea/}).first().click();
  await expect(page).toHaveURL(/notebook.*view=bib-weiner-1988/);
  await expect(page.locator('.nb-page details[open]')).toContainText('The Trobrianders of Papua New Guinea');
  await expect(page.locator('article.source-reading')).toHaveCount(0);
});

test('all seven illustrations and choices work on a narrow screen', async ({page}) => {
  await page.setViewportSize({width:320,height:760});
  await page.goto('./journey/');
  const chapters = page.getByRole('combobox',{name:'Journey chapter'});
  for (let i=1;i<=7;i++) {
    await chapters.selectOption(String(i));
    const image = page.locator('.thread-plate img');
    await image.evaluate((img:HTMLImageElement) => img.decode());
    await expect(image).toBeInViewport();
    const choices = page.locator('.thread-choices button');
    await expect(choices).toHaveCount(3);
    for (const choice of await choices.all()) {
      await choice.click();
      await expect(choice).toHaveAttribute('aria-pressed','true');
      await expect(page.locator('.thread-lines [data-current=true]')).toHaveCount(1);
      await expect(page.locator('.yj-reading h3')).toBeVisible();
    }
    await expect(page.locator('.top-nav__actions button').last()).toBeInViewport({ratio:0.98});
    expect(await page.locator('.thread-study').evaluate(el=>el.scrollWidth-el.clientWidth)).toBeLessThanOrEqual(1);
    await capture(page,'phone-stage-'+i);
  }
});
