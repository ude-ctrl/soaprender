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
  await menu.getByRole('button', { name: section.title, exact: true }).first().click();
  await expect(heading).toBeFocused();
  await expect(heading).toBeInViewport();
  await page.getByRole('button', { name: 'Síntese', exact: true }).click();
  await expect(menu).toHaveCount(0);
  await trigger.click();
  await field.fill(cartography.topico_id + ' ' + section.title);
  await dialog.locator('li button').filter({ hasText: section.title }).first().click();
  await expect(heading).toBeFocused();
  await expect(menu).toHaveCount(1);
  await expect(page.locator('[id="' + section.sectionId + '"]')).toHaveCount(1);
  await trigger.click();
  await page.keyboard.press('Escape');
  await expect(dialog).not.toBeVisible();
  await expect(trigger).toBeFocused();
});

test('busca suspensa na prática; recarga e retomada preservam rascunho', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Questões FCC', exact: true }).click();
  const search = page.getByRole('button', { name: 'Buscar unidade ou assunto' });
  await expect(search).toBeDisabled();
  await page.keyboard.press('Control+k');
  await expect(page.getByRole('dialog')).not.toBeVisible();
  await page.locator('label.option:has(input[value="B"])').click();
  await page.getByRole('button', { name: 'Sair da sessão' }).click();
  await expect(search).toBeEnabled();
  await page.getByRole('button', { name: 'Questões FCC', exact: true }).click();
  await expect(page.locator('input[value="B"]')).toBeChecked();
});

test('sumário móvel e imersivo sem duplicação; Escape fecha busca primeiro', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 760 });
  await page.goto('/');
  await page.getByRole('button', { name: 'Buscar unidade ou assunto' }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByRole('searchbox').fill('CE-GEO-02');
  await dialog.locator('li button').first().click();
  await page.locator('details.section-menu-inline > summary').click();
  await page.getByRole('navigation', { name: 'Nesta unidade' }).getByRole('button', { name: section.title, exact: true }).first().click();
  await expect(page.locator('[id="' + section.sectionId + '"]')).toBeFocused();
  await expect(page.locator('details.section-menu-inline')).not.toHaveAttribute('open', '');
  await page.getByRole('button', { name: 'Leitura imersiva', exact: true }).click();
  await expect(page.locator('details.section-menu-immersive')).toHaveCount(1);
  await page.keyboard.press('Control+k');
  await expect(dialog).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(dialog).not.toBeVisible();
  await expect(page.locator('.is-immersive')).toHaveCount(1);
  await page.keyboard.press('Escape');
  await expect(page.locator('.is-immersive')).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});
