import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';
import type { Unit } from '../../src/content/schema';

const bundle = JSON.parse(readFileSync(new URL('../../seduc-ma-bundle.json', import.meta.url), 'utf8')) as { unidades: Unit[] };
const cartography = bundle.unidades.find(unit => unit.topico_id === 'CE-GEO-02')!;
const redaction = bundle.unidades.find(unit => unit.topico_id === 'RED-FCC-02')!;

const eligibleCards = redaction.flashcards.filter(c=>c.card_id!=='RED-FCC-02-FC001');

test('seletor mostra a unidade, quantidade e permite escolher outra sem perder o contexto', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 760 });
  await page.goto('/');
  await page.getByRole('button', { name: 'Flashcards', exact: true }).click();
  const dialog = page.getByRole('dialog', { name: 'Personalizar sessão de estudo' });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByText('Unidade sugerida', { exact: true })).toBeVisible();
  await dialog.getByRole('button', { name: 'Selecionar outra unidade' }).click();
  await dialog.getByLabel('Disciplina', { exact: true }).selectOption(redaction.disciplina_id);
  await dialog.getByLabel('Unidade', { exact: true }).selectOption(redaction.topico_id);
  await expect(dialog.getByRole('heading', { name: redaction.titulo })).toBeVisible();
  await expect(dialog.getByText(redaction.topico_id + ' · ' + eligibleCards.length + ' flashcards')).toBeVisible();
  expect(redaction.flashcards).toHaveLength(20);
  expect(eligibleCards).toHaveLength(19);
  const bounds = await dialog.boundingBox();
  expect(bounds!.x).toBeGreaterThanOrEqual(0);
  expect(bounds!.x + bounds!.width).toBeLessThanOrEqual(320);
  await dialog.getByRole('button', { name: 'Iniciar prática' }).click();
  await expect(page.locator('.card-position')).toHaveText('1 / ' + eligibleCards.length);
  await expect.poll(() => page.evaluate(() => JSON.parse(sessionStorage.getItem('soaprender.practice.v1')!).active)).toBe('card:' + redaction.topico_id);
  const ids = await page.evaluate(()=>{const s=JSON.parse(sessionStorage.getItem('soaprender.practice.v1')!);return s.saved[s.active].itemIds});
  expect(ids).toEqual(eligibleCards.map(c=>c.card_id));
  await page.getByRole('button', { name: 'Sair da sessão' }).click();
  await page.getByRole('button', { name: 'Questões FCC', exact: true }).click();
  await page.keyboard.press('Escape');
  await expect(dialog).not.toBeVisible();
  await expect(page.getByRole('heading', { name: 'Seu plano de estudos' })).toBeVisible();
});

test('atalhos diretos, fontes recolhíveis e navegação sequencial no leitor', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Buscar unidade ou assunto' }).click();
  await page.getByRole('searchbox').fill(cartography.topico_id);
  await page.locator('.search-results li button').first().click();
  const references = page.locator('.unit-references');
  await expect(references).not.toHaveAttribute('open', '');
  await expect(references.locator('li').first()).toBeHidden();
  await references.locator('summary').click();
  await expect(references.locator('li').first()).toBeVisible();
  expect(await references.locator('li').count()).toBe(cartography.fontes_primarias.length);
  await references.locator('summary').click();
  const footer = page.getByRole('region', { name: 'Continuar estudo' });
  await footer.getByRole('button', { name: /Resolver questões/ }).click();
  await expect(page.getByRole('heading', { name: 'Questão 1 de ' + cartography.questoes.length })).toBeVisible();
  await page.getByRole('button', { name: 'Sair da sessão' }).click();
  await footer.getByRole('button', { name: /Próxima unidade/ }).click();
  await expect(page.locator('[id="CE-GEO-03--inicio"]')).toBeFocused();
  await page.getByRole('button', { name: 'Síntese', exact: true }).click();
  await footer.getByRole('button', { name: /Unidade anterior/ }).click();
  await expect(page.locator('[id="CE-GEO-02--inicio"]')).toBeFocused();
  await page.getByRole('button', { name: 'Início', exact: true }).click();
  await page.getByRole('button', { name: 'Questões FCC', exact: true }).click();
  const dialog = page.getByRole('dialog', { name: 'Personalizar sessão de estudo' });
  await expect(dialog.getByRole('heading', { name: cartography.titulo })).toBeVisible();
});
