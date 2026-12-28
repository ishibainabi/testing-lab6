
async function resetWorkspace(request: APIRequestContext) {
  const response = await request.post('/api/v1/workspace/reset');

  expect(response.status()).toBe(204);
}
import { test, expect } from '@playwright/test';
import { studentName, studentGroup } from './test-data';

test('TC-03: повторное применение промокода не увеличивает скидку', async ({ page }) => {

  // 1. Открываем магазин
  await page.goto('/');

  // 2. Авторизуемся
  await page.getByRole('textbox', { name: 'ФИО' })
    .fill(studentName);

  await page.getByRole('textbox', { name: 'Группа' })
    .fill(studentGroup);

  await page.getByRole('button', { name: 'Войти в магазин' }).click();

  await expect(
    page.getByRole('button', { name: 'Выйти' })
  ).toBeVisible();

  // 3. Открываем корзину и получаем её исходное состояние
  const initialCartPromise = page.waitForResponse(response =>
    response.url().includes('/api/v1/cart') &&
    !response.url().includes('/api/v1/cart/promo') &&
    response.request().method() === 'GET'
  );

  await page.getByRole('link', { name: 'Корзина' }).click();

  const initialCartResponse = await initialCartPromise;
  const initialCartBody = await initialCartResponse.text();
  const initialCart = JSON.parse(initialCartBody);

  console.log('Исходная корзина:');
  console.log(initialCart);

  // Проверяем, что корзина действительно пустая
  expect(initialCart.items).toHaveLength(0);
  expect(initialCart.discount).toBe(0);

  // 4. Возвращаемся в каталог
  await page.goto('/');

  // 5. Открываем карточку рюкзака
  await page.getByRole('link', { name: 'Рюкзак' }).first().click();

  // 6. Устанавливаем количество — 2 штуки
  const quantity = page.getByRole('spinbutton', { name: 'Количество' });
  await quantity.fill('2');

  // 7. Добавляем товар в корзину
  await page.getByRole('button', { name: 'Добавить в корзину' }).click();

  // 8. Переходим в корзину
  const cartBeforePromoPromise = page.waitForResponse(response =>
    response.url().includes('/api/v1/cart') &&
    !response.url().includes('/api/v1/cart/promo') &&
    response.request().method() === 'GET'
  );

  await page.getByRole('link', { name: 'Корзина' }).click();

  const cartBeforePromoResponse = await cartBeforePromoPromise;
  const cartBeforePromoBody = await cartBeforePromoResponse.text();
  const cartBeforePromo = JSON.parse(cartBeforePromoBody);

  console.log('Корзина до применения промокода:');
  console.log(cartBeforePromo);

  // 9. Проверяем состав корзины и исходные суммы
  expect(cartBeforePromo.items).toHaveLength(1);
  expect(cartBeforePromo.items[0].product_id).toBe('p03');
  expect(cartBeforePromo.items[0].quantity).toBe(2);
  expect(cartBeforePromo.subtotal).toBe(400000);
  expect(cartBeforePromo.discount).toBe(0);

  // 10. Вводим промокод
  const promoInput = page.getByRole('textbox', { name: 'Промокод' });
  await promoInput.fill('STUDENT10');

  const applyButton = page.getByRole('button', { name: 'Применить' });

  // 11. Первое применение промокода
  const firstPromoPromise = page.waitForResponse(response =>
    response.url().includes('/api/v1/cart/promo') &&
    response.request().method() === 'POST'
  );

  await applyButton.click();

  const firstPromoResponse = await firstPromoPromise;
  const firstPromoBody = await firstPromoResponse.text();
  const firstCart = JSON.parse(firstPromoBody);

  console.log('Первое применение промокода:');
  console.log('HTTP-статус:', firstPromoResponse.status());
  console.log(firstCart);

  // 12. Второе применение промокода
  const secondPromoPromise = page.waitForResponse(response =>
    response.url().includes('/api/v1/cart/promo') &&
    response.request().method() === 'POST'
  );

  await applyButton.click();

  const secondPromoResponse = await secondPromoPromise;
  const secondPromoBody = await secondPromoResponse.text();
  const secondCart = JSON.parse(secondPromoBody);

  console.log('Второе применение промокода:');
  console.log('HTTP-статус:', secondPromoResponse.status());
  console.log(secondCart);

  // 13. Проверяем правильность скидки после первого применения
  expect(firstPromoResponse.status()).toBe(200);
  expect(firstCart.subtotal).toBe(400000);
  expect(firstCart.discount).toBe(40000);
  expect(firstCart.delivery).toBe(0);
  expect(firstCart.total).toBe(360000);

  // 14. Проверяем, что повторное применение не изменило скидку
  expect(secondPromoResponse.status()).toBe(200);
  expect(secondCart.subtotal).toBe(400000);
  expect(secondCart.discount).toBe(40000);
  expect(secondCart.delivery).toBe(0);
  expect(secondCart.total).toBe(360000);

  expect(secondCart.discount).toBe(firstCart.discount);
  expect(secondCart.total).toBe(firstCart.total);

});
