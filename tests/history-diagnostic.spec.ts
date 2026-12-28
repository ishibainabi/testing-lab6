
async function resetWorkspace(request: APIRequestContext) {
  const response = await request.post('/api/v1/workspace/reset');

  expect(response.status()).toBe(204);
}

import { test, expect } from '@playwright/test';
import { studentName, studentGroup } from './test-data';

test('Диагностика GET-запроса истории заказов', async ({ page }) => {
  await page.goto('/');

  await page.getByRole('textbox', { name: 'ФИО' }).fill(studentName);
  await page.getByRole('textbox', { name: 'Группа' }).fill(studentGroup);

  await page.getByRole('button', {
    name: 'Войти в магазин'
  }).click();

  await expect(
    page.getByRole('link', { name: 'Каталог' })
  ).toBeVisible();

  const responsePromise = page.waitForResponse(response =>
    response.url().includes('/api/v1/orders') &&
    response.request().method() === 'GET'
  );

  await page.getByRole('link', {
    name: 'Мои заказы'
  }).click();

  const response = await responsePromise;

console.log('HTTP-статус GET /api/v1/orders:', response.status());

expect(response.status()).toBe(200);
});
