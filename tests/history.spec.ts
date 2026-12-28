async function resetWorkspace(request: APIRequestContext) {
  const response = await request.post('/api/v1/workspace/reset');

  expect(response.status()).toBe(204);
}

import { test, expect, Page } from '@playwright/test';

const fio = 'Каюрина Кристина Андреевна';
const group = 'БАС2303';

type Order = {
  id: string;
  created_at: string;
  recipient: string;
  address: string;
  items: {
    product_id: string;
    name: string;
    price: number;
    quantity: number;
    line_total: number;
  }[];
  subtotal: number;
  discount: number;
  delivery: number;
  total: number;
};

// Вход в рабочее пространство
async function login(page: Page) {
  await page.goto('/');

  await page.getByRole('textbox', { name: 'ФИО' }).fill(fio);
  await page.getByRole('textbox', { name: 'Группа' }).fill(group);

  await page.getByRole('button', { name: 'Войти в магазин' }).click();

  await expect(
    page.getByRole('link', { name: 'Каталог' })
  ).toBeVisible();
}

// Создание одного заказа через интерфейс
async function createOrder(
  page: Page,
  productName: string,
  quantity: number,
  address: string,
  expectedSubtotal: number,
  expectedDiscount: number,
  expectedTotal: number
): Promise<Order> {

  await page.getByRole('link', { name: 'Каталог' }).click();

  await page.getByRole('link', {
    name: productName,
    exact: true
  }).first().click();

  await page.getByRole('spinbutton', {
    name: 'Количество'
  }).fill(String(quantity));

  await page.getByRole('button', {
    name: 'Добавить в корзину'
  }).click();

  await page.getByRole('link', {
    name: 'Корзина'
  }).click();

  await page.getByRole('textbox', {
    name: 'Адрес доставки'
  }).fill(address);

  // Применяем промокод
  const promoResponsePromise = page.waitForResponse(response =>
    response.url().includes('/api/v1/cart/promo') &&
    response.request().method() === 'POST'
  );

  await page.getByRole('textbox', {
    name: 'Промокод'
  }).fill('STUDENT10');

  await page.getByRole('button', {
    name: 'Применить'
  }).click();

  const promoResponse = await promoResponsePromise;

  expect(promoResponse.status()).toBe(200);

  const cart = await promoResponse.json();

  expect(cart.subtotal).toBe(expectedSubtotal);
  expect(cart.discount).toBe(expectedDiscount);
  expect(cart.total).toBe(expectedTotal);

  // Оформляем заказ
  const orderResponsePromise = page.waitForResponse(response =>
    response.url().includes('/api/v1/orders') &&
    response.request().method() === 'POST'
  );

  await page.getByRole('button', {
    name: 'Оформить заказ'
  }).click();

  const orderResponse = await orderResponsePromise;

  expect(orderResponse.status()).toBe(201);

  const order = await orderResponse.json() as Order;

  console.log(
    `Создан заказ по адресу "${address}":`,
    JSON.stringify(order, null, 2)
  );

  return order;
}

// Получение истории заказов.
// Ожидание устанавливается до перехода на страницу.

async function openOrderHistory(page: Page): Promise<Order[]> {

  const historyResponsePromise = page.waitForResponse(response => {
    const url = new URL(response.url());

    return url.pathname === '/api/v1/orders' &&
      response.request().method() === 'GET';
  });

  await page.getByRole('link', {
    name: 'Мои заказы'
  }).click();

  const historyResponse = await historyResponsePromise;

  expect(historyResponse.status()).toBe(200);

  const history = await historyResponse.json();

  expect(Array.isArray(history)).toBe(true);

  return history as Order[];
}


test('TC-06 — история сохраняет два заказа и скидки после повторного входа', async ({ page }) => {

  // 1. Вход
  await login(page);

  // 2. Создание первого заказа: два рюкзака
  const firstOrder = await createOrder(
    page,
    'Рюкзак',
    2,
    'Адрес для первого заказа',
    400000,
    40000,
    360000
  );

  expect(firstOrder.items[0].product_id).toBe('p03');
  expect(firstOrder.discount).toBe(40000);
  expect(firstOrder.total).toBe(360000);

  // Мягкая проверка количества:
  // известный дефект не останавливает выполнение теста.
  expect.soft(firstOrder.items[0].quantity).toBe(2);

  // 3. Создание второго заказа: пять настольных ламп
  const secondOrder = await createOrder(
    page,
    'Настольная лампа',
    5,
    'Адрес для второго заказа',
    500000,
    50000,
    450000
  );

  expect(secondOrder.items[0].product_id).toBe('p02');
  expect(secondOrder.discount).toBe(50000);
  expect(secondOrder.total).toBe(450000);

  expect.soft(secondOrder.items[0].quantity).toBe(5);

  // Проверяем уникальность идентификаторов заказов.
  expect.soft(firstOrder.id).not.toBe(secondOrder.id);

  // 4. Получаем историю до выхода
  const historyBeforeLogout = await openOrderHistory(page);

  console.log(
    'История до повторного входа:',
    JSON.stringify(historyBeforeLogout, null, 2)
  );

  // Ищем заказы по адресам, а не только по ID:
  // так можно обнаружить ситуацию с одинаковыми ID.
  const firstInHistory = historyBeforeLogout.find(order =>
    order.address === 'Адрес для первого заказа'
  );

  const secondInHistory = historyBeforeLogout.find(order =>
    order.address === 'Адрес для второго заказа'
  );

  expect.soft(firstInHistory).toBeTruthy();
  expect.soft(secondInHistory).toBeTruthy();

  if (firstInHistory) {
    expect.soft(firstInHistory.discount).toBe(40000);
    expect.soft(firstInHistory.total).toBe(360000);
  }

  if (secondInHistory) {
    expect.soft(secondInHistory.discount).toBe(50000);
    expect.soft(secondInHistory.total).toBe(450000);
  }

  // Проверяем, что история содержит два заказа.
  expect.soft(historyBeforeLogout).toHaveLength(2);

  // 5. Выход
  await page.getByRole('button', {
    name: 'Выйти'
  }).click();

  await expect(
    page.getByRole('textbox', { name: 'ФИО' })
  ).toBeVisible();

  // 6. Повторный вход
  await login(page);

  // 7. Повторное получение истории
  const historyAfterLogin = await openOrderHistory(page);

  console.log(
    'История после повторного входа:',
    JSON.stringify(historyAfterLogin, null, 2)
  );

  // 8. Проверяем сохранность обоих заказов
  const savedFirstOrder = historyAfterLogin.find(order =>
    order.address === 'Адрес для первого заказа'
  );

  const savedSecondOrder = historyAfterLogin.find(order =>
    order.address === 'Адрес для второго заказа'
  );

  expect.soft(savedFirstOrder).toBeTruthy();
  expect.soft(savedSecondOrder).toBeTruthy();

  expect.soft(historyAfterLogin).toHaveLength(2);

  // 9. Проверяем сохранность скидок и итоговых сумм
  if (savedFirstOrder) {
    expect.soft(savedFirstOrder.discount).toBe(40000);
    expect.soft(savedFirstOrder.total).toBe(360000);
  }

  if (savedSecondOrder) {
    expect.soft(savedSecondOrder.discount).toBe(50000);
    expect.soft(savedSecondOrder.total).toBe(450000);
  }

  console.log('Проверка истории после повторного входа завершена.');
});
