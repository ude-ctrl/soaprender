import { expect, test, type Page } from '@playwright/test';

async function exportProgress(page: Page) {
  await page.getByRole('button', { name: 'Ajustes', exact: true }).click();
  const pending = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Exportar progresso', exact: true }).click();
  const stream = await (await pending).createReadStream();
  if (!stream) throw new Error('Backup indisponível');
  const chunks = [];
  for await (const part of stream) chunks.push(part);
  return JSON.parse(Buffer.concat(chunks).toString('utf8'));
}
const legacy = { version: 1, appearance: 'dark', intensity: 'focus', streakFreezes: 0,
  attempts: [{ itemId: 'CG-GHM-04-Q001', choice: 'D', rating: 'again', at: 1000, wasRecovery: false, submissionId: 'historical:0' }] };

test('resultado histórico exibe a versão anterior e não reclassifica nem duplica tentativa', async ({ page }) => {
  await page.addInitScript(progress => {
    const key = 'question:CG-GHM-04';
    if (!localStorage.getItem('de-v1.4:soaprender.progress.v1')) localStorage.setItem('de-v1.4:soaprender.progress.v1', JSON.stringify(progress));
    if (!sessionStorage.getItem('de-v1.4:soaprender.practice.v1')) sessionStorage.setItem('de-v1.4:soaprender.practice.v1', JSON.stringify({
      active: key, saved: { [key]: { id: 'historical', itemIds: ['CG-GHM-04-Q001'], index: 0, recovery: false,
        returnTo: 'home', unitId: 'CG-GHM-04', discipline: 'CG-GHM', scrollY: 0,
        draft: { answer: 'D', excluded: [], confidence: 'think' } } }
    }));
  }, legacy);
  await page.goto('/');
  await expect(page.getByText(/Registro histórico: versão anterior/)).toBeVisible();
  await expect(page.locator('.option-row.wrong input')).toHaveAttribute('value', 'D');
  await expect(page.locator('.option-row.correct input')).toHaveAttribute('value', 'A');
  await expect(page.locator('.option-row.wrong')).toContainText('95%');
  await page.reload();
  await expect(page.getByText(/Registro histórico: versão anterior/)).toBeVisible();
  expect(await exportProgress(page)).toEqual(legacy);
});

test('backup inválido e cancelamento não alteram dados existentes', async ({ page }) => {
  await page.addInitScript(progress => {
    if (!localStorage.getItem('de-v1.4:soaprender.progress.v1')) localStorage.setItem('de-v1.4:soaprender.progress.v1', JSON.stringify(progress));
  }, legacy);
  await page.goto('/');
  expect(await exportProgress(page)).toEqual(legacy);
  const file = page.getByLabel('Importar progresso');
  await file.setInputFiles({ name: 'invalid.json', mimeType: 'application/json', buffer: Buffer.from('{"version":1}') });
  await expect(page.getByText('Arquivo inválido ou incompatível com este catálogo.')).toBeVisible();
  expect(await exportProgress(page)).toEqual(legacy);
  await file.setInputFiles({ name: 'empty.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify({ ...legacy, attempts: [] })) });
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.getByRole('button', { name: 'Cancelar', exact: true }).click();
  expect(await exportProgress(page)).toEqual(legacy);
});

test('busca: 30 consultas locais, latência observada e paginação', async ({ page, browserName }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  await page.getByRole('button', { name: 'Buscar unidade ou assunto' }).click();
  const field = page.getByRole('searchbox');
  await field.fill('cartografia');
  const more = page.getByRole('button', { name: 'Mostrar mais' });
  if (await more.isVisible()) {
    await expect(page.locator('.search-results li')).toHaveCount(20);
    await more.click();
    expect(await page.locator('.search-results li').count()).toBeGreaterThan(20);
  }
  const queries = ['cartografia','projeções','CE-GEO-02','escala','latitude','geodésia','climatologia','relevo','solo','biomas',
    'Maranhão','quilombola','população','urbanização','agricultura','indústria','globalização','geopolítica','território','região',
    'pontuação','crase','coesão','redação','planilha','raciocínio','porcentagem','censo','Amazônia','zzzzsemresultado'];
  const durations: number[] = [];
  for (const query of queries) {
    const start = performance.now();
    await field.fill(query);
    await page.evaluate(() => new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
    await expect(field).toHaveValue(query);
    durations.push(performance.now() - start);
  }
  durations.sort((a,b) => a-b);
  const p95 = durations[Math.ceil(durations.length * .95) - 1];
  console.log('EI-002 LATENCIA', JSON.stringify({ browser: browserName, queries: durations.length, p95_ms: Math.round(p95),
    methodology: 'Playwright fill + dois frames + confirmação do campo; índice aquecido, inclui automação' }));
  await expect(page.getByText('Nenhum resultado. Tente outro termo ou código da unidade.')).toBeVisible();
});
