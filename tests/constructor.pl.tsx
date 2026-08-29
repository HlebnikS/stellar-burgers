import { test, expect } from '@playwright/test';
import path from 'path';

const BUN_ID = '643d69a5c3f7b9001cfa093c';
const MAIN_ID = '643d69a5c3f7b9001cfa093e';

const BUN_NAME = 'Краторная булка N-200i';
const MAIN_NAME = 'Биокотлета из марсианской Магнолии';

test.describe('Конструктор бургера', () => {
  test.beforeEach(async ({ context, page }) => {
    const ingredientsHar = path.resolve(__dirname, './hars/ingredients.har');
    const userHar = path.resolve(__dirname, './hars/user.har');
    const orderHar = path.resolve(__dirname, './hars/order.har');

    await page.routeFromHAR(ingredientsHar, {
      url: '**/api/ingredients',
      notFound: 'fallback'
    });

    await page.routeFromHAR(userHar, {
      url: '**/api/auth/user',
      notFound: 'fallback'
    });

    await page.routeFromHAR(orderHar, {
      url: '**/api/orders',
      notFound: 'fallback'
    });

    await context.addCookies([
      {
        name: 'accessToken',
        value: 'Bearer mock-access-token',
        url: 'http://localhost:4000'
      }
    ]);

    await page.addInitScript(() => {
      localStorage.setItem('refreshToken', 'mock-refresh-token');
    });

    await page.goto('/');
  });

  test('Добавление булки и начинки из списка в конструктор', async ({
    page
  }) => {
    const bunCard = page.getByTestId(`ingredient-${BUN_ID}`);
    const mainCard = page.getByTestId(`ingredient-${MAIN_ID}`);
    const burgerConstructor = page.getByTestId('burger-constructor');

    await expect(bunCard).toBeVisible();
    await expect(mainCard).toBeVisible();

    await bunCard.getByRole('button', { name: 'Добавить' }).click();

    await mainCard.getByRole('button', { name: 'Добавить' }).click();

    await expect(
      burgerConstructor.getByText(`${BUN_NAME} (верх)`, {
        exact: true
      })
    ).toBeVisible();

    await expect(
      burgerConstructor.getByText(MAIN_NAME, {
        exact: true
      })
    ).toBeVisible();
  });

  test('Открытие и закрытие модального окна ингредиента', async ({ page }) => {
    const bunCard = page.getByTestId(`ingredient-${BUN_ID}`);

    await expect(bunCard).toBeVisible();

    await bunCard.getByText(BUN_NAME, { exact: true }).click();

    const modal = page.getByTestId('modal');

    await expect(modal).toBeVisible();

    await expect(
      modal.getByText('Детали ингредиента', {
        exact: true
      })
    ).toBeVisible();

    await expect(
      modal.getByText(BUN_NAME, {
        exact: true
      })
    ).toBeVisible();

    await expect(
      modal.getByText('420', {
        exact: true
      })
    ).toBeVisible();

    await expect(
      modal.getByText('80', {
        exact: true
      })
    ).toBeVisible();

    await modal.getByRole('button', { name: 'Закрыть' }).click();

    await expect(modal).not.toBeVisible();
  });

  test('Создание заказа', async ({ page }) => {
    const bunCard = page.getByTestId(`ingredient-${BUN_ID}`);
    const mainCard = page.getByTestId(`ingredient-${MAIN_ID}`);
    const burgerConstructor = page.getByTestId('burger-constructor');

    await expect(bunCard).toBeVisible();
    await expect(mainCard).toBeVisible();

    await bunCard.getByRole('button', { name: 'Добавить' }).click();

    await mainCard.getByRole('button', { name: 'Добавить' }).click();

    await expect(
      burgerConstructor.getByText(`${BUN_NAME} (верх)`, {
        exact: true
      })
    ).toBeVisible();

    await expect(
      burgerConstructor.getByText(MAIN_NAME, {
        exact: true
      })
    ).toBeVisible();

    await page
      .getByRole('button', {
        name: /оформить заказ/i
      })
      .click();

    const modal = page.getByTestId('modal');

    await expect(modal).toBeVisible();

    await expect(
      modal.getByText('12345', {
        exact: true
      })
    ).toBeVisible();

    await modal.getByRole('button', { name: 'Закрыть' }).click();

    await expect(modal).not.toBeVisible();

    await expect(
      burgerConstructor.getByText(`${BUN_NAME} (верх)`, {
        exact: true
      })
    ).not.toBeVisible();

    await expect(
      burgerConstructor.getByText(MAIN_NAME, {
        exact: true
      })
    ).not.toBeVisible();

    await expect(
      burgerConstructor.getByText('Выберите булки').first()
    ).toBeVisible();

    await expect(
      burgerConstructor.getByText('Выберите начинку', {
        exact: true
      })
    ).toBeVisible();
  });
});
