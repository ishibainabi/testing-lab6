async function resetWorkspace(request: APIRequestContext) {
  const response = await request.post('/api/v1/workspace/reset');

  expect(response.status()).toBe(204);
}
import { test, expect, APIRequestContext } from '@playwright/test';
test('TC-05: оформление заказа на два рюкзака с промокодом STUDENT10', async ({ page }) => {

  // 1. Авторизация
  await page.goto('/');

  await page.getByRole('textbox', { name: 'ФИО' })
    .fill('Каюрина Кристина Андреевна');

  await page.getByRole('textbox', { name: 'Группа' })
    .fill('БАС2303');

  await page.getByRole('button', { name: 'Войти в магазин' }).click();

  // 2. Проверяем, что корзина пуста
  await page.getByRole('link', { name: 'Корзина' }).click();

  await expect(
    page.getByRole('link', { name: 'Рюкзак' })
  ).toHaveCount(0);

  // 3. Открываем карточку рюкзака
  await page.goto('/');

  await page.getByRole('link', { name: 'Рюкзак' }).first().click();

  // 4. Добавляем два рюкзака
  const quantityInput = page.getByRole('spinbutton', {
    name: 'Количество'
  });

  await quantityInput.fill('2');

  await page.getByRole('button', {
    name: 'Добавить в корзину'
  }).click();

  // 5. Переходим в корзину
  await page.getByRole('link', { name: 'Корзина' }).click();

  // Проверяем состав корзины
  await expect(
    page.getByRole('link', { name: 'Рюкзак' })
  ).toBeVisible();

  // 6. Указываем получателя и адрес доставки
  await page.getByRole('textbox', { name: 'Имя получателя' })
    .fill('Каюрина Кристина Андреевна');

  await page.getByRole('textbox', { name: 'Адрес доставки' })
    .fill('Москва 24');

  // 7. Применяем промокод
  await page.getByRole('textbox', { name: 'Промокод' })
    .fill('STUDENT10');

  await page.getByRole('button', { name: 'Применить' }).click();

  // 8. Проверяем расчёт скидки и доставки
  await expect(page.getByText('−400,00 ₽')).toBeVisible();

  await expect(page.getByText('Бесплатно')).toBeVisible();

  // 9. Ожидаем ответ сервера при оформлении заказа
  const orderResponsePromise = page.waitForResponse(response =>
    response.url().includes('/api/v1/orders') &&
    response.request().method() === 'POST'
  );

  await page.getByRole('button', {
    name: 'Оформить заказ'
  }).click();

  const orderResponse = await orderResponsePromise;

  console.log('HTTP-статус оформления заказа:', orderResponse.status());

  expect(orderResponse.status()).toBe(201);

  // 10. Получаем данные созданного заказа
  const order = await orderResponse.json();

  console.log('Созданный заказ:');
  console.log(JSON.stringify(order, null, 2));

  // 11. Проверяем данные заказа
  expect(order.id).toBeTruthy();
  expect(order.recipient).toBe('Каюрина Кристина Андреевна');
  expect(order.address).toBe('Москва 24');

  expect(order.items).toHaveLength(1);
  expect(order.items[0].product_id).toBe('p03');
  expect(order.items[0].quantity).toBe(2);

  expect(order.subtotal).toBe(400000);
  expect(order.discount).toBe(40000);
  expect(order.delivery).toBe(0);
  expect(order.total).toBe(360000);

  console.log('ID созданного заказа:', order.id);
  console.log('TC-05: заказ успешно оформлен и проверен');

});
