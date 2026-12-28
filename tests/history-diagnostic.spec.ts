
async function resetWorkspace(request: APIRequestContext) {
  const response = await request.post('/api/v1/workspace/reset');

  expect(response.status()).toBe(204);
}

import { test, expect } from '@playwright/test';

const fio = 'Каюрина Кристина Андреевна';
const group = 'БАС2303';

test('Диагностика GET-запроса истории заказов', async ({ page }) => {
  await page.goto('/');

  await page.getByRole('textbox', { name: 'ФИО' }).fill(fio);
  await page.getByRole('textbox', { name: 'Группа' }).fill(group);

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

  console.log('URL запроса:', response.url());
  console.log('HTTP-статус:', response.status());
  console.log('Тело ответа:');
  console.log(await response.text());

  expect(response.status()).toBe(200);
});
