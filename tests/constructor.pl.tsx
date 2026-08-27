import { test, expect } from '@playwright/test';
import fs from 'fs';
import path from 'path';

// Читаем HAR-файлы и извлекаем данные
function getHarData(harPath: string) {
  const harContent = fs.readFileSync(harPath, 'utf-8');
  const har = JSON.parse(harContent);
  const entry = har.log.entries[0];
  return JSON.parse(entry.response.content.text);
}

test.describe('Конструктор бургера', () => {
  test.beforeEach(async ({ context, page }) => {
    // Пути к HAR-файлам
    const ingredientsHar = path.resolve(__dirname, './hars/ingredients.har');
    const userHar = path.resolve(__dirname, './hars/user.har');
    const orderHar = path.resolve(__dirname, './hars/order.har');

    // Извлекаем данные из HAR-файлов
    const ingredientsData = getHarData(ingredientsHar);
    const userData = getHarData(userHar);
    const orderData = getHarData(orderHar);

    // Перехватываем запросы и возвращаем данные из HAR
    await context.route('**/api/ingredients', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(ingredientsData)
      });
    });

    await context.route('**/api/auth/user', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(userData)
      });
    });

    await context.route('**/api/orders', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(orderData)
      });
    });

    // Подставляем токены авторизации
    await page.addInitScript(() => {
      localStorage.setItem('accessToken', 'Bearer mock-access-token');
      document.cookie = 'refreshToken=mock-refresh-token';
    });

    await page.goto('/');
  });

  test('Добавление булки и начинки из списка в конструктор', async ({
    page
  }) => {
    await page
      .getByText('Добавить')
      .first()
      .waitFor({ state: 'visible', timeout: 10000 });

    const addButton = page.getByText('Добавить').first();
    await addButton.dblclick();
    await page.waitForTimeout(1000);

    const addMainButton = page.getByText('Добавить').nth(1);
    await addMainButton.dblclick();
    await page.waitForTimeout(1000);

    await expect(page.getByText('Краторная булка N-200i').nth(1)).toBeVisible({
      timeout: 5000
    });
    await expect(
      page.getByText('Биокотлета из марсианской Магнолии').nth(1)
    ).toBeVisible({ timeout: 5000 });
  });

  test('Открытие и закрытие модального окна ингредиента', async ({ page }) => {
    await page
      .getByText('Добавить')
      .first()
      .waitFor({ state: 'visible', timeout: 10000 });

    await page.getByText('Краторная булка N-200i').first().click();
    await expect(page.getByText('Детали ингредиента')).toBeVisible({
      timeout: 5000
    });

    // Проверка, что в модалке данные именно этого ингредиента
    await expect(page.getByText('Краторная булка N-200i').nth(1)).toBeVisible({
      timeout: 3000
    });
    await expect(page.getByText('420')).toBeVisible({ timeout: 3000 });
    await expect(page.getByText('80')).toBeVisible({ timeout: 3000 });

    await page.keyboard.press('Escape');
    await expect(page.getByText('Детали ингредиента')).not.toBeVisible({
      timeout: 3000
    });

    await page.getByText('Краторная булка N-200i').first().click();
    await expect(page.getByText('Детали ингредиента')).toBeVisible({
      timeout: 5000
    });

    await page.mouse.click(50, 50);
    await page.waitForTimeout(500);
    await expect(page.getByText('Детали ингредиента')).not.toBeVisible({
      timeout: 3000
    });
  });

  test('Создание заказа', async ({ page }) => {
    await page
      .getByText('Добавить')
      .first()
      .waitFor({ state: 'visible', timeout: 10000 });

    await page.getByText('Добавить').first().dblclick();
    await page.getByText('Добавить').nth(1).dblclick();
    await page.waitForTimeout(1000);

    await page.getByRole('button', { name: /оформить заказ/i }).click();

    await expect(page.getByText('12345')).toBeVisible({ timeout: 5000 });

    await page.keyboard.press('Escape');
    await expect(page.getByText('12345')).not.toBeVisible({ timeout: 3000 });
  });
});
