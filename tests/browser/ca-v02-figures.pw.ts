import { expect, test } from '@playwright/test';

test('SVGs CA revisados carregam e permanecem no leitor em desktop e mobile', async ({ page }) => {
  await page.goto('/');
  for (const [width, theme] of [[1440, 'light'], [360, 'dark']] as const) {
    await page.setViewportSize({ width, height: 900 });
    if (theme === 'dark') await page.getByRole('button', { name: 'Usar aparência escura' }).click();
    for (const [unit, names] of [['CE-GEO-09', ['transicao.svg']], ['CE-GEO-10', ['solo.svg', 'balanco.svg']]] as const) {
      await page.getByRole('button', { name: 'Buscar unidade ou assunto' }).click();
      await page.getByRole('searchbox').fill(unit);
      await page.locator('.search-results li button').first().click();
      for (const name of names) {
        const image = page.locator('img[src$="' + name + '"]');
        await image.scrollIntoViewIfNeeded();
        await expect(image).toBeVisible();
        await expect.poll(() => image.evaluate(el => (el as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
        expect(await image.getAttribute('alt')).toBeTruthy();
        const box = await image.boundingBox();
        expect(box!.x).toBeGreaterThanOrEqual(0);
        expect(box!.x + box!.width).toBeLessThanOrEqual(width + 1);
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    }
  }
});
