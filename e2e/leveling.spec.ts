import { Page, expect, test } from '@playwright/test';

/** Campo do Pokémon (combobox com autocompletar). */
const pokemonField = (page: Page) => page.getByRole('combobox', { name: 'Seu Pokémon' });

test.describe('Onde upar', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/onde-upar');
    await page.evaluate(() => localStorage.clear());
    await page.reload();
  });

  test('abre com o ranking e o melhor lugar para o Pokémon padrão', async ({ page }) => {
    await expect(pokemonField(page)).toHaveValue('Charizard');
    await expect(page.locator('app-best-hunt h2')).toHaveText('Bosque Florido dos Parasect');
    await expect(page.locator('app-hunt-row').first()).toContainText('abates/h');
    await expect(page.locator('app-hunt-row').first()).toContainText('VIP:');
  });

  test('o link do topo leva do ranking por tipo ao Onde upar', async ({ page }) => {
    await page.goto('/geral');
    await page
      .getByRole('navigation', { name: 'Seções' })
      .getByRole('link', { name: 'Onde upar' })
      .click();

    await expect(page).toHaveURL(/\/onde-upar$/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Onde upar');
  });

  test('autocompleta o nome e troca o Pokémon', async ({ page }) => {
    await pokemonField(page).fill('pika');
    await page.getByRole('option', { name: /Pikachu/ }).click();

    await expect(pokemonField(page)).toHaveValue('Pikachu');
    await expect(page.locator('app-pokemon-summary h3')).toHaveText('Pikachu');
  });

  test('o modal lista todos e filtra por tipo e nível do selvagem', async ({ page }) => {
    await page.getByRole('button', { name: 'Ver todos os Pokémon' }).click();
    const dialog = page.getByRole('dialog', { name: 'Todos os Pokémon' });
    await expect(dialog).toContainText('649 Pokémon');

    await dialog
      .getByRole('group', { name: 'Filtrar por tipo' })
      .getByRole('button', { name: 'Fogo' })
      .click();
    await dialog.getByLabel('Nível do selvagem de').fill('300');
    await dialog.getByLabel('até').fill('500');

    await expect(dialog).toContainText('6 Pokémon');
    await dialog.getByRole('button', { name: /Torchic/ }).click();
    await expect(dialog).toBeHidden();
    await expect(pokemonField(page)).toHaveValue('Torchic');
  });

  test('salvar, salvar como novo e remover ficam guardados no navegador', async ({ page }) => {
    await page.getByRole('button', { name: 'Salvar', exact: true }).click();
    await expect(page.getByRole('status')).toHaveText('Salvo');

    await page.getByLabel('Nível do Pokémon').fill('250');
    await expect(page.getByRole('status')).toHaveText('Alterações não salvas');
    await page.getByRole('button', { name: 'Salvar como novo' }).click();
    await page.reload();

    await expect(page.getByLabel('Nível do Pokémon')).toHaveValue('250');
    await page.getByRole('button', { name: /Recentes/ }).click();
    await expect(page.getByRole('listbox')).toContainText('Nv. 250');
    await expect(page.getByRole('listbox')).toContainText('Nv. 100');
    await page.keyboard.press('Escape');

    await page.getByRole('button', { name: 'Remover' }).click();
    await page.reload();
    await expect(page.getByLabel('Nível do Pokémon')).toHaveValue('100');
  });

  test('região e ordenação mudam o ranking', async ({ page }) => {
    await page.getByLabel('Nível do treinador').fill('300');
    await page
      .getByRole('group', { name: 'Região' })
      .getByRole('button', { name: /Johto/ })
      .click();

    await expect(page.locator('.page-status')).toContainText('em Johto');
    await page
      .getByRole('group', { name: 'Ordenar o ranking' })
      .getByRole('button', { name: 'Menos hits' })
      .click();
    await expect(page.locator('app-best-hunt small')).toContainText('menos hits');
  });

  test('o roteiro começa escondido, abre com o botão e fecha de novo', async ({ page }) => {
    const show = page.getByRole('button', { name: /Mostrar roteiro/ });
    const body = page.locator('#leveling-route-body');
    await expect(show).toHaveAttribute('aria-expanded', 'false');
    await expect(body).toHaveAttribute('inert');
    await expect(page.locator('app-route-stage')).toHaveCount(0);

    await show.click();
    await expect(page.locator('app-route-stage').first()).toContainText(
      'Bosque Florido dos Paras',
      { timeout: 15_000 },
    );
    await expect(page.locator('app-route-stage').last()).toContainText('2.000');
    await expect(body).not.toHaveAttribute('inert');

    await page.getByRole('button', { name: /Esconder roteiro/ }).click();
    await expect(page.getByRole('button', { name: /Mostrar roteiro/ })).toHaveAttribute(
      'aria-expanded',
      'false',
    );
    await expect(body).toHaveAttribute('inert');
  });
});
