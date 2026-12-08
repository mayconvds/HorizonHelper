import { expect, test } from '@playwright/test';

test.describe('Ranking por tipo', () => {
  test('abre na aba Geral com Mewtwo em 1º pela nota de combate', async ({ page }) => {
    await page.goto('/');

    await expect(page).toHaveURL(/\/geral$/);
    await expect(page.locator('.chart__name-text').first()).toHaveText('Mewtwo');
    await expect(page.getByRole('heading', { level: 2 }).filter({ hasText: 'lugar' })).toHaveText(
      'Do 1º ao 345º lugar · Nota de combate',
    );
  });

  test('troca de aba muda a URL e o ambiente de cor', async ({ page }) => {
    await page.goto('/geral');

    await page
      .getByRole('group', { name: 'Tipo' })
      .getByRole('button', { name: /Psíquico/ })
      .click();

    await expect(page).toHaveURL(/\/psiquico$/);
    await expect(page.locator('body')).toHaveAttribute('data-group', 'psiquico');
  });

  test('a medida escolhida reordena os cartões', async ({ page }) => {
    await page.goto('/psiquico');

    await page
      .getByRole('group', { name: 'Medida do gráfico' })
      .getByRole('button', { name: /Soma/ })
      .click();

    await expect(page.locator('app-pokemon-card').first()).toHaveId('gallade');
    await expect(page.locator('app-pokemon-card').first().locator('.card__position')).toContainText(
      '1º',
    );
  });

  test('o tooltip do golpe mostra nível, poder e recarga', async ({ page, isMobile }) => {
    await page.goto('/fada');
    const segment = page
      .locator('.chart__row')
      .first()
      .locator('.power-bar__segment--move')
      .first();

    if (isMobile) {
      await segment.tap();
    } else {
      await segment.hover();
    }

    const tooltip = page.getByRole('tooltip');
    await expect(tooltip).toBeVisible();
    await expect(tooltip).toContainText('Nível');
    await expect(tooltip).toContainText('Poder');
    await expect(tooltip).toContainText('Recarga');
  });

  test('link direto para uma aba funciona ao recarregar', async ({ page }) => {
    await page.goto('/fogo');
    await page.reload();

    await expect(page.locator('body')).toHaveAttribute('data-group', 'fogo');
    await expect(page.locator('app-pokemon-card').first()).toBeVisible();
  });

  test('a faixa do bônus mostra os tipos de hoje e leva à semana', async ({ page }) => {
    await page.goto('/geral');
    const strip = page.getByRole('complementary', { name: 'Bônus de EXP de hoje' });
    await expect(strip).toContainText('+25% de EXP hoje');

    await strip.getByRole('link', { name: /Ver a semana/ }).click();

    await expect(page).toHaveURL(/\/bonus-exp$/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Bônus de EXP por tipo');
    await expect(page.locator('.week__day')).toHaveCount(7);
    await expect(page.getByRole('complementary', { name: 'Bônus de EXP de hoje' })).toHaveCount(0);

    await page.getByRole('group', { name: 'Tipos' }).getByRole('button', { name: 'Fada' }).click();
    await expect(page.locator('.answer')).toContainText('Fada: domingo');
  });
});
