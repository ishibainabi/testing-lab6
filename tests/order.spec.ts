
import { test, expect } from '@playwright/test';
import { studentName, studentGroup } from './test-data';

test('TC-05: оформление заказа на два рюкзака с промокодом STUDENT10', async ({ page }) => {

  // 1. Авторизация
  await page.goto('/');

  await page.getByRole('textbox', { name: 'ФИО' })
    .fill(studentName);

  await page.getByRole('textbox', { name: 'Группа' })
    .fill(studentGroup);

  await page.getByRole('button', { name: 'Войти в магазин' }).click();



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

  await expect(
    page.getByRole('link', { name: 'Рюкзак' })
  ).toBeVisible();

  // 6. Указываем получателя и адрес доставки
  await page.getByRole('textbox', { name: 'Имя получателя' })
    .fill(studentName);

  await page.getByRole('textbox', { name: 'Адрес доставки' })
    .fill('Москва 24');

  // 7. Применяем промокод
  await page.getByRole('textbox', { name: 'Промокод' })
    .fill('STUDENT10');

  await page.getByRole('button', { name: 'Применить' }).click();

  // 8. Проверяем скидку и бесплатную доставку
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

  expect(orderResponse.status()).toBe(201);

  // 10. Получаем данные созданного заказа
  const order = await orderResponse.json();

  // 11. Проверяем данные заказа
  expect(order.id).toBeTruthy();
  expect(order.recipient).toBe(studentName);
  expect(order.address).toBe('Москва 24');

  expect(order.items).toHaveLength(1);
  expect(order.items[0].product_id).toBe('p03');
  expect(order.items[0].quantity).toBe(2);

  expect(order.subtotal).toBe(400000);
  expect(order.discount).toBe(40000);
  expect(order.delivery).toBe(0);
  expect(order.total).toBe(360000);

  console.log('TC-05: заказ успешно оформлен и проверен');
});
