
async function resetWorkspace(request: APIRequestContext) {
  const response = await request.post('/api/v1/workspace/reset');

  expect(response.status()).toBe(204);
}
import { test, expect, APIRequestContext } from '@playwright/test';

test('TC-04: нельзя добавить рюкзаков больше доступного остатка при непустой корзине', async ({ page }) => {

  // 1. Вход в учебное пространство
  await page.goto('/');

  await page.getByRole('textbox', { name: 'ФИО' })
    .fill('Каюрина Кристина Андреевна');

  await page.getByRole('textbox', { name: 'Группа' })
    .fill('БАС2303');

  await page.getByRole('button', { name: 'Войти в магазин' }).click();

  // 2. Проверяем исходное состояние корзины
  await page.getByRole('link', { name: 'Корзина' }).click();

 await expect(
   page.getByRole('heading', { name: 'Корзина' })
 ).toBeVisible();

  // Если корзина не пуста, тест останавливается,
  // чтобы не смешивать результаты разных запусков
  await expect(
    page.getByRole('link', { name: 'Блокнот' })
  ).toHaveCount(0);

  await expect(
    page.getByRole('link', { name: 'Рюкзак' })
  ).toHaveCount(0);

  // 3. Добавляем один блокнот
  await page.goto('/');

  await page.getByRole('link', { name: 'Блокнот' }).first().click();

  await page.getByRole('button', { name: 'Добавить в корзину' }).click();

  // 4. Открываем карточку рюкзака
  await page.goto('/');

  await page.getByRole('link', { name: 'Рюкзак' }).first().click();

  const quantityInput = page.getByRole('spinbutton', {
    name: 'Количество'
  });

  // 5. Получаем актуальный остаток из атрибута max
  const maxValue = await quantityInput.getAttribute('max');

  expect(maxValue).not.toBeNull();

  const availableStock = Number(maxValue);

  expect(Number.isInteger(availableStock)).toBe(true);
  expect(availableStock).toBeGreaterThan(0);

  console.log('Доступный остаток рюкзаков:', availableStock);

  // 6. Пытаемся указать количество больше остатка
  const excessiveQuantity = availableStock + 1;

  await quantityInput.fill(String(excessiveQuantity));

  // Проверяем браузерную валидацию
  const isInvalid = await quantityInput.evaluate(
    element => (element as HTMLInputElement).validity.rangeOverflow
  );

  expect(isInvalid).toBe(true);

  console.log('Превышение остатка обнаружено браузером:', isInvalid);

  // 7. Пытаемся добавить недоступное количество
  await page.getByRole('button', {
    name: 'Добавить в корзину'
  }).click();

  // 8. Проверяем содержимое корзины
  await page.getByRole('link', { name: 'Корзина' }).click();

  // Блокнот должен остаться
  await expect(
    page.getByRole('link', { name: 'Блокнот' })
  ).toBeVisible();

  // Рюкзак не должен появиться
  await expect(
    page.getByRole('link', { name: 'Рюкзак' })
  ).toHaveCount(0);

  console.log('Корзина после проверки:');
  console.log(await page.locator('body').innerText());

});
