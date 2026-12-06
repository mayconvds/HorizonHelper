import { expect, test } from '@playwright/test';

test.describe('Onde caçar', () => {
  test('mostra o mapa, o treinador e o melhor caçador do Breloom', async ({ page }) => {
    await page.goto('/onde-cacar?pokemon=breloom');

    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Onde caçar Breloom');
    const sheet = page.locator('app-target-sheet');
    await expect(sheet).toContainText('Floresta dos Breloom');
    await expect(sheet).toContainText('Mapa · Hoenn');
    await expect(sheet).toContainText('Nv. 500');
    await expect(page.locator('.best-hunter h3')).toHaveText('Rayquaza');
    await expect(page.locator('app-hunter-row')).toHaveCount(25);
    await expect(page.locator('app-hunting-page')).not.toContainText('abates');
    await expect(page.locator('app-hunting-page')).not.toContainText('EXP/h');
  });

  test('"Mostrar todos" lista as 649 espécies', async ({ page }) => {
    await page.goto('/onde-cacar?pokemon=breloom');

    await page.getByRole('button', { name: 'Mostrar todos os 649' }).click();

    await expect(page.locator('app-hunter-row')).toHaveCount(649);
  });

  test('Pokémon desconhecido mostra o aviso com o link para o ranking', async ({ page }) => {
    await page.goto('/onde-cacar?pokemon=nao-existe');

    await expect(page.getByText('Pokémon não encontrado.')).toBeVisible();
    await page.locator('.empty-search').getByRole('link', { name: 'Ranking por tipo' }).click();
    await expect(page).toHaveURL(/\/geral$/);
  });

  test('a barra do topo abre o Onde caçar e a busca escolhe o alvo', async ({ page }) => {
    await page.goto('/onde-upar');
    await page
      .getByRole('navigation', { name: 'Seções' })
      .getByRole('link', { name: 'Onde caçar' })
      .click();

    await expect(page).toHaveURL(/\/onde-cacar$/);
    await expect(page.getByText('Escolha um Pokémon na busca acima.')).toBeVisible();

    await page.getByRole('combobox', { name: 'Buscar Pokémon' }).fill('brelo');
    await page.getByRole('option', { name: /Breloom/ }).click();

    await expect(page).toHaveURL(/\/onde-cacar\?pokemon=breloom$/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Onde caçar Breloom');
    await expect(page.locator('app-hunter-row')).toHaveCount(25);
  });

  test('o modal "Todos os Pokémon" também troca o alvo', async ({ page }) => {
    await page.goto('/onde-cacar?pokemon=breloom');

    await page.getByRole('button', { name: 'Ver todos os Pokémon' }).click();
    const dialog = page.getByRole('dialog', { name: 'Todos os Pokémon' });
    await dialog.getByLabel('Nome').fill('Torchic');
    await dialog.getByRole('button', { name: /Torchic/ }).click();

    await expect(page).toHaveURL(/\/onde-cacar\?pokemon=torchic$/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Onde caçar Torchic');
  });

  test('a foto do Pokémon no card abre o Onde caçar numa nova aba', async ({ page, context }) => {
    await page.goto('/planta');
    const card = page
      .locator('app-pokemon-card')
      .filter({ has: page.getByRole('heading', { name: 'Breloom', exact: true }) });
    await expect(
      card.getByRole('link', { name: 'Onde caçar Shroomish (abre em nova aba)' }),
    ).toHaveAttribute('href', '/onde-cacar?pokemon=shroomish');

    const [tab] = await Promise.all([
      context.waitForEvent('page'),
      card.getByRole('link', { name: 'Onde caçar Breloom (abre em nova aba)' }).first().click(),
    ]);

    await expect(tab).toHaveURL(/\/onde-cacar\?pokemon=breloom$/);
    await expect(tab.getByRole('heading', { level: 1 })).toHaveText('Onde caçar Breloom');
    await expect(page).toHaveURL(/\/planta$/);
  });
});
