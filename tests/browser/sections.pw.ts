import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { extractSections } from '../../src/content/sections';
import type { Unit } from '../../src/content/schema';

const bundle = JSON.parse(readFileSync(new URL('../../seduc-ma-bundle.json', import.meta.url), 'utf8')) as { unidades: Unit[] };
const cartography = bundle.unidades.find(unit => unit.topico_id === 'CE-GEO-02')!;
const section = extractSections(cartography).find(s => s.level === 2 && s.title.length > 8)!;

test('busca e sumário compartilham âncoras, inclusive ao voltar da síntese', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  const trigger = page.getByRole('button', { name: 'Buscar unidade ou assunto' });
  await trigger.click();
  const dialog = page.getByRole('dialog');
  const field = dialog.getByRole('searchbox');
  await expect(field).toBeFocused();
  await field.fill('CE-GEO-02');
  await dialog.locator('li button').first().click();
  await expect(page.locator('[id="CE-GEO-02--inicio"]')).toBeFocused();
  const menu = page.getByRole('navigation', { name: 'Nesta unidade' });
  const heading = page.locator('[id="' + section.sectionId + '"]');
  await expect(menu).toBeHidden();
  await page.locator('.section-menu-inline > button').click();
  await menu.getByRole('button', { name: section.title, exact: true }).first().click();
  await expect(heading).toBeFocused();
  await expect(heading).toBeInViewport();
  await page.getByRole('button', { name: 'Síntese', exact: true }).click();
  await expect(menu).toHaveCount(0);
  await trigger.click();
  await field.fill(cartography.topico_id + ' ' + section.title);
  await dialog.locator('li button').filter({ hasText: section.title }).first().click();
  await expect(heading).toBeFocused();
  await expect(menu).toBeHidden();
  await expect(page.locator('[id="' + section.sectionId + '"]')).toHaveCount(1);
  await trigger.click();
  await page.keyboard.press('Escape');
  await expect(dialog).not.toBeVisible();
  await expect(trigger).toBeFocused();
});

test('busca suspensa na prática; recarga e retomada preservam rascunho', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Questões FCC', exact: true }).click();
  await page.getByRole('button', { name: 'Iniciar prática', exact: true }).click();
  const search = page.getByRole('button', { name: 'Buscar unidade ou assunto' });
  await expect(search).toBeDisabled();
  await page.keyboard.press('Control+k');
  await expect(page.getByRole('dialog')).not.toBeVisible();
  await page.locator('label.option:has(input[value="B"])').click();
  await page.getByRole('button', { name: 'Sair da sessão' }).click();
  await expect(search).toBeEnabled();
  await page.getByRole('button', { name: 'Questões FCC', exact: true }).click();
  await page.getByRole('button', { name: 'Iniciar prática', exact: true }).click();
  await expect(page.locator('input[value="B"]')).toBeChecked();
});

test('sumário móvel e imersivo sem duplicação; Escape fecha busca primeiro', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 760 });
  await page.goto('/');
  await page.getByRole('button', { name: 'Buscar unidade ou assunto' }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByRole('searchbox').fill('CE-GEO-02');
  await dialog.locator('li button').first().click();
  await page.locator('.section-menu-inline > button').click();
  await page.getByRole('navigation', { name: 'Nesta unidade' }).getByRole('button', { name: section.title, exact: true }).first().click();
  await expect(page.locator('[id="' + section.sectionId + '"]')).toBeFocused();
  await expect(page.locator('.toc-dialog')).not.toBeVisible();
  await page.getByRole('button', { name: 'Foco Total', exact: true }).click();
  await expect(page.locator('.section-menu-immersive')).toHaveCount(1);
  await page.keyboard.press('Control+k');
  await expect(dialog).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(dialog).not.toBeVisible();
  await expect(page.locator('.is-immersive')).toHaveCount(1);
  await page.keyboard.press('Escape');
  await expect(page.locator('.is-immersive')).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('DE v0.2: sumário acompanha leitura e ajustes continuam acessíveis', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  await page.getByRole('button', { name: 'Buscar unidade ou assunto' }).click();
  await page.getByRole('searchbox').fill('CE-GEO-02');
  await expect(page.locator('.search-results li')).toHaveCount(1);
  await page.locator('.search-results li button').click();
  await page.getByRole('button', { name: 'Recolher menu lateral' }).click();
  const settings = page.getByRole('button', { name: 'Ajustes de leitura' });
  await settings.focus();
  await page.keyboard.press('Enter');
  const size = page.getByRole('dialog').getByRole('slider', { name: 'Tamanho do texto' });
  await size.focus();
  await page.keyboard.press('Home');
  for (let i = 0; i < 6; i++) await page.keyboard.press('ArrowRight');
  await expect(page.locator('html')).toHaveAttribute('data-size', '22');
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toBeHidden();
  await expect(settings).toBeFocused();
  await page.setViewportSize({ width: 390, height: 760 });
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight * .45));
  const menu = page.locator('.section-menu-inline');
  await expect(menu.locator(':scope > button')).toBeInViewport();
  await menu.locator(':scope > button').click();
  await expect(menu.getByRole('navigation')).toBeVisible();
  const popup = await menu.getByRole('navigation').boundingBox();
  expect(popup!.x).toBeGreaterThanOrEqual(0);
  expect(popup!.x + popup!.width).toBeLessThanOrEqual(391);
  await menu.getByRole('button', { name: section.title, exact: true }).first().click();
  const target = page.locator('[id="' + section.sectionId + '"]');
  await expect(target).toBeFocused();
  const top = await target.boundingBox(), toolbar = await page.locator('.reader-toolbar').boundingBox();
  expect(top!.y).toBeGreaterThanOrEqual(toolbar!.y + toolbar!.height - 1);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
});

test('atalhos de fonte usam o tamanho da central e cabem na barra compacta', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto('/');
  await page.getByRole('button', { name: 'Buscar unidade ou assunto' }).click();
  await page.getByRole('searchbox').fill('CE-GEO-02');
  await page.locator('.search-results li button').first().click();
  const toolbar = page.locator('.reader-toolbar');
  const minus = toolbar.getByRole('button', { name: 'Diminuir fonte' });
  const plus = toolbar.getByRole('button', { name: 'Aumentar fonte' });
  const prose = page.locator('.reader-copy .prose').first();
  const settings = page.getByRole('button', { name: 'Ajustes de leitura' });
  const slider = page.getByRole('slider', { name: 'Tamanho do texto' });
  await expect(prose).toHaveCSS('font-size', '18px');
  expect((await toolbar.boundingBox())!.height).toBeLessThanOrEqual(48);
  await plus.click();
  await expect(prose).toHaveCSS('font-size', '19px');
  await expect(page.getByRole('dialog')).toBeHidden();
  await settings.click();
  await expect(slider).toHaveValue('19');
  await slider.press('End');
  await page.keyboard.press('Escape');
  await expect(plus).toBeDisabled();
  await minus.click();
  await expect(prose).toHaveCSS('font-size', '23px');
  await plus.press('Enter');
  await expect(plus).toBeDisabled();
  await expect(minus).toBeFocused();
  await settings.click();
  await slider.press('Home');
  await page.keyboard.press('Escape');
  await expect(minus).toBeDisabled();
  await plus.press('Enter');
  await expect(prose).toHaveCSS('font-size', '17px');
  await minus.press('Space');
  await expect(minus).toBeDisabled();
  await expect(plus).toBeFocused();
  await page.keyboard.press('Enter');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-size', '17');
  await expect(page.locator('html')).toHaveAttribute('data-leading', '1.7');
});

test('mudar a fonte preserva o trecho visível no leitor e no Foco Total', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.getByRole('button', { name: 'Buscar unidade ou assunto' }).click();
  await page.getByRole('searchbox').fill('CE-GEO-02');
  await page.locator('.search-results li button').first().click();
  await page.evaluate(() => document.fonts.ready.then(() => true));
  const paragraph = page.locator('.theory-body .prose p').nth(20);
  const increase = page.getByRole('button', { name: 'Aumentar fonte' });
  const decrease = page.getByRole('button', { name: 'Diminuir fonte' });
  for (const immersive of [false, true]) {
    if (immersive) await page.getByRole('button', { name: 'Foco Total', exact: true }).click();
    await paragraph.evaluate(el => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
    const middle = () => paragraph.evaluate(el => {
      const rect = el.getBoundingClientRect();
      return rect.top + rect.height / 2;
    });
    const original = await middle();
    for (const button of [increase, increase, decrease, decrease]) {
      await button.click();
      await expect.poll(async () => Math.abs(await middle() - original)).toBeLessThan(4);
    }
    await page.getByRole('button', { name: 'Ajustes de leitura' }).click();
    await page.getByRole('slider', { name: 'Tamanho do texto' }).press('End');
    await page.keyboard.press('Escape');
    // A large slider jump rewraps the text. Keep the passage within half a line of its prior position.
    const halfLine = await paragraph.evaluate(el => parseFloat(getComputedStyle(el).lineHeight) / 2);
    await expect(paragraph).toBeInViewport();
    await expect.poll(async () => Math.abs(await middle() - original)).toBeLessThan(halfLine);
    await page.getByRole('button', { name: 'Ajustes de leitura' }).click();
    await page.getByRole('slider', { name: 'Tamanho do texto' }).press('Home');
    await page.keyboard.press('Escape');
  }
});

test('DE v0.2: bordas essenciais têm contraste nos dois temas', async ({ page }) => {
  await page.goto('/');
  for (let i = 0; i < 2; i++) {
    await page.getByRole('button', { name: 'Buscar unidade ou assunto' }).click();
    const ratio = await page.getByRole('searchbox').evaluate(el => {
      const color = (s: string) => s.match(/[\d.]+/g)!.slice(0,3).map(Number);
      const lum = (s: string) => color(s).map(x => x / 255).map(x => x <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4).reduce((sum,x,i) => sum + x * [.2126,.7152,.0722][i],0);
      const style = getComputedStyle(el);
      const border = lum(style.borderTopColor);
      const background = lum(getComputedStyle(el.closest('dialog')!).backgroundColor);
      return (Math.max(border,background)+.05)/(Math.min(border,background)+.05);
    });
    expect(ratio).toBeGreaterThanOrEqual(3);
    await page.keyboard.press('Escape');
    if (i === 0) await page.getByRole('button', { name: 'Usar aparência escura' }).click();
  }
});
