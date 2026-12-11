import { expect, test, type Page } from '@playwright/test';

const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true });

test('Foco Total conserva a resposta, troca de ambiente e restaura a leitura', async ({ page }) => {
  await page.goto('/');
  await button(page, 'Buscar unidade ou assunto').click();
  await page.getByRole('searchbox').fill('CE-GEO-02');
  await page.locator('.search-results li button').first().click();
  await expect(page.getByRole('navigation', { name: 'Nesta unidade' })).toBeHidden();
  await button(page, 'Foco Total').click();
  await button(page, 'Sumário da unidade').click();
  const dialog = page.getByRole('dialog', { name: 'Sumário da unidade' });
  const entry = dialog.getByRole('navigation').getByRole('button').nth(2);
  const title = await entry.innerText();
  await entry.click();
  const target = page.getByRole('heading', { name: title, exact: true }).first();
  await expect(target).toBeFocused();
  await expect(target).toBeInViewport();
  await page.reload();
  await expect(target).toBeInViewport();
  await expect(page.locator('.site-sidebar')).toBeHidden();
  await page.keyboard.press('Escape');
  await expect(button(page, 'Foco Total')).toBeFocused();
  await expect(target).toBeInViewport();
  await button(page, 'Foco Total').click();
  async function switchTo(name: string) {
    await button(page, 'Ambientes de estudo').click();
    await page.getByRole('dialog').getByRole('button', {name, exact: true}).click();
    await expect(page.locator('.site-sidebar')).toBeHidden();
  }
  await switchTo('Questões');
  await page.setViewportSize({ width: 320, height: 568 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  await page.locator('.option').first().click();
  const choice = await page.locator('.option input:checked').inputValue();
  await switchTo('Flashcards');
  await button(page, 'Mostrar resposta').click();
  await page.getByRole('button', {name: /^Bom em /}).click();
  await switchTo('Revisão');
  await expect(page.getByRole('heading', {name:'Revisões'})).toBeVisible();
  await switchTo('Questões');
  await expect(page.locator('.option input:checked')).toHaveValue(choice);
  await button(page, 'Confirmar resposta').click();
  await expect(page.getByRole('complementary', {name: 'Feedback da questão'})).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('.site-sidebar')).toBeVisible();
});

test('perfis aplicam parâmetros da bancada e preservam comportamento e preferências entre abas', async ({ page, context }) => {
  await page.goto('/');
  await button(page, 'Ajustes').click();
  await page.getByLabel('Mostrar tempo de treino e sequência de acertos').click();
  await expect(page.getByLabel('Mostrar tempo de treino e sequência de acertos')).toBeChecked();
  await page.getByText('Preferências de estudo e acessibilidade', {exact:true}).click();
  await page.getByRole('combobox', {name: 'Movimento', exact:true}).selectOption('reduce');
  await button(page, 'Conforto').click();
  await expect(page.locator('html')).toHaveAttribute('data-size', '21');
  await expect(page.locator('html')).toHaveAttribute('data-measure', '680');
  const other = await context.newPage();
  await other.goto('/');
  await expect(other.locator('html')).toHaveAttribute('data-profile', 'comfort');
  await button(page, 'Escuro').click();
  await expect(other.locator('html')).toHaveAttribute('data-font', 'sans');
  await expect(other.locator('html')).toHaveAttribute('data-motion', 'reduce');
  await button(page, 'Padrão').click();
  await expect(page.getByLabel('Mostrar tempo de treino e sequência de acertos')).toBeChecked();
  await page.getByText('Ajustes avançados de aparência', {exact:true}).click();
  await page.getByLabel('Peso dos títulos', {exact:true}).focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('.profile-state')).toHaveText('Personalizado');
  await page.reload();
  await expect(page.locator('.profile-state')).toHaveText('Personalizado');
  await button(page, 'Padrão').click();
  await expect(page.locator('html')).toHaveAttribute('data-weight', '560');
  await expect(page.locator('html')).toHaveAttribute('data-sound', 'off');
});

test('experimento ignora progresso, layout e sessão da origem estável', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('soaprender.progress.v1', JSON.stringify({version:1,appearance:'dark',intensity:'arena',
      attempts:[],streakFreezes:0}));
    sessionStorage.setItem('soaprender.practice.v1','sentinela');
    localStorage.setItem('soaprender.layout.navigation','true');
  });
  await page.goto('http://127.0.0.1:4178/');
  await expect(page.locator('.environment-note')).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('data-profile','standard');
  await expect(button(page, 'Recolher menu lateral')).toBeVisible();
  await button(page,'Flashcards').click();
  await page.getByRole('button', { name: 'Iniciar prática', exact: true }).click();
  await button(page,'Mostrar resposta').click();
  await page.getByRole('button',{name:/^Bom em /}).click();
  expect(await page.evaluate(() => sessionStorage.getItem('soaprender.practice.v1'))).toBe('sentinela');
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('soaprender.progress.v1')!).attempts)).toEqual([]);
});

test('edição de produção conserva o tamanho legado e aceita uma nova escolha', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('soaprender.layout.reader-size', 'large');
    localStorage.setItem('de-v1.4:preferences', '{"size":"16"}');
  });
  await page.goto('/');
  await expect(page.locator('.environment-note')).toHaveCount(0);
  await expect(page.locator('html')).toHaveAttribute('data-size', '22');
  await button(page, 'Ajustes').click();
  await button(page, 'Padrão').click();
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-size', '18');
  expect(await page.evaluate(() => localStorage.getItem('soaprender.layout.reader-size'))).toBe('large');
});
