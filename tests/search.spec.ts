async function resetWorkspace(request: APIRequestContext) {
  const response = await request.post('/api/v1/workspace/reset');

  expect(response.status()).toBe(204);
}
import { test, expect } from '@playwright/test';
import { studentName, studentGroup } from './test-data';


test('TC-02: поиск товаров по фрагменту названия', async ({ page }) => {
  await page.goto('/');

  // Вход в магазин
  await page.getByRole('textbox', { name: 'ФИО' })
   .fill(studentName);

  await page.getByRole('textbox', { name: 'Группа' })
 .fill(studentGroup);

  await page.getByRole('button', { name: 'Войти в магазин' }).click();

  const search = page.getByRole('textbox', {
    name: 'Поиск по названию'
  });

  // Поиск по всем категориям
  const allResponsePromise = page.waitForResponse(response =>
    response.url().includes('/api/v1/products?') &&
    response.url().includes('search=')
  );

  await search.fill('ка');
  await search.press('Enter');

  const allResponse = await allResponsePromise;
  const allProducts = await allResponse.json();

  const allNames = allProducts.map((p: { name: string }) => p.name).sort();

  console.log('Все категории:', allNames);

  // Проверка результатов поиска
  expect(allNames).toEqual([
    'Кабель',
    'Папка',
    'Ручка',
    'Термокружка'
  ].sort());

  // Поиск только в аксессуарах
  const accessoriesResponsePromise = page.waitForResponse(response =>
    response.url().includes('/api/v1/products?') &&
    response.url().includes('category=accessories')
  );

  await page.getByLabel(
    'КатегорияВсе категорииКанцелярияЭлектроникаАксессуары'
  ).selectOption('accessories');

  const accessoriesResponse = await accessoriesResponsePromise;
  const accessoriesProducts = await accessoriesResponse.json();

  const accessoriesNames = accessoriesProducts
    .map((p: { name: string }) => p.name)
    .sort();

  console.log('Аксессуары:', accessoriesNames);

  expect(accessoriesNames).toEqual(['Термокружка']);
});
