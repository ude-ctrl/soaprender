import { expect, test } from '@playwright/test';

test('microdesign editorial mantém abas, atalhos e alvos móveis operacionais', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  await page.getByRole('button', { name: 'Buscar unidade ou assunto', exact: true }).click();
  await page.getByRole('searchbox').fill('CE-GEO-03');
  await page.locator('.search-results li button').first().click();
  const toolbar = page.locator('.reader-toolbar');
  const theory = toolbar.getByRole('button', { name: 'Teoria', exact: true });
  const summary = toolbar.getByRole('button', { name: 'Síntese', exact: true });
  const indicator = (button: typeof theory) => button.evaluate(el => {
    const style = getComputedStyle(el, '::after');
    return style.content !== 'none' && style.height === '2px';
  });
  await expect(theory).toHaveAttribute('aria-pressed', 'true');
  expect(await indicator(theory)).toBe(true);
  await summary.click();
  await expect(summary).toHaveAttribute('aria-pressed', 'true');
  expect(await indicator(summary)).toBe(true);
  expect(await indicator(theory)).toBe(false);
  await theory.click();
  const tools = toolbar.locator('.immerse-control');
  expect((await tools.boundingBox())!.x).toBeGreaterThan((await summary.boundingBox())!.x);
  const toc = toolbar.getByRole('button', { name: 'Sumário da unidade', exact: true });
  await toc.click();
  await expect(page.getByRole('dialog', { name: 'Sumário da unidade' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(toc).toBeFocused();
  await page.setViewportSize({ width: 320, height: 568 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  for (const name of ['Trilha', 'Teoria', 'Síntese', 'Diminuir fonte', 'Aumentar fonte', 'Sumário da unidade', 'Foco Total']) {
    const control = toolbar.getByRole('button', { name, exact: true });
    await expect(control).toBeVisible();
    const rect = (await control.boundingBox())!;
    expect(rect.width).toBeGreaterThanOrEqual(44);
    expect(rect.height).toBeGreaterThanOrEqual(44);
    expect(rect.x).toBeGreaterThanOrEqual(0);
    expect(rect.x + rect.width).toBeLessThanOrEqual(321);
  }
  await toolbar.getByRole('button', { name: 'Aumentar fonte', exact: true }).click();
  await expect(page.locator('html')).toHaveAttribute('data-size', '19');
  await toolbar.getByRole('button', { name: 'Foco Total', exact: true }).click();
  await expect(page.locator('.topbar')).toBeHidden();
  await page.keyboard.press('Escape');
  await expect(page.locator('.topbar')).toBeVisible();
});
