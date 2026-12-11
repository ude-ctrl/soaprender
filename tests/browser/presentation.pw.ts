import { expect, test } from '@playwright/test';

test('permutação mantém seleção e ordem na recarga; feedback usa mapeamento correto', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Questões FCC', exact: true }).click();
  await page.getByRole('button', { name: 'Iniciar prática', exact: true }).click();
  const labels = page.locator('.option input');
  const order = await labels.evaluateAll(nodes => nodes.map(node => (node as HTMLInputElement).value));
  expect([...order].sort()).toEqual(['A','B','C','D','E']);
  const first = page.locator('.option').first();
  await first.click();
  await page.reload();
  await expect(page.locator('.option input').first()).toBeChecked();
  expect(await labels.evaluateAll(nodes => nodes.map(node => (node as HTMLInputElement).value))).toEqual(order);
  await page.getByRole('button', { name: 'Confirmar resposta' }).click();
  await expect(page.getByRole('heading', { name: /Gabarito/ })).toBeVisible();
  await expect(page.locator('.option-row.correct')).toHaveCount(1);
});

test('rascunho anterior de item corrigido requer escolha explícita antes de substituir', async ({ page }) => {
  await page.addInitScript(() => {
    const key = 'question:CG-GHM-04';
    if (!sessionStorage.getItem('soaprender.practice.v1')) sessionStorage.setItem('soaprender.practice.v1', JSON.stringify({
      active: key, saved: { [key]: { id: 'old-session', itemIds: ['CG-GHM-04-Q001'], index: 0, recovery: false,
        returnTo: 'home', unitId: 'CG-GHM-04', discipline: 'CG-GHM', scrollY: 0, draft: { answer: 'A', excluded: ['B'], confidence: 'think' } } }
    }));
  });
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Este item foi revisado' })).toBeVisible();
  await expect(page.getByText(/Escolha original A:/)).toBeVisible();
  await expect(page.getByRole('button', { name: 'Confirmar resposta' })).toHaveCount(0);
  await page.reload();
  await expect(page.getByText(/Alternativas originais eliminadas: B/)).toBeVisible();
  await page.getByRole('button', { name: 'Iniciar versão revisada' }).click();
  await expect(page.locator('input[type=radio]:checked')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Confirmar resposta' })).toBeDisabled();
});
