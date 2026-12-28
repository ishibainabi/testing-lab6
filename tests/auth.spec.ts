import { test, expect } from '@playwright/test';

test('TC-01: вход и выход из учебного пространства', async ({ page }) => {
  // 1. Открываем главную страницу магазина
  await page.goto('/');

  // 2. Заполняем данные пользователя
  await page.getByRole('textbox', { name: 'ФИО' })
    .fill('Каюрина Кристина Андреевна');

  await page.getByRole('textbox', { name: 'Группа' })
    .fill('БАС2303');

  // 3. Выполняем вход
  await page.getByRole('button', { name: 'Войти в магазин' })
    .click();

  // 4. Проверяем, что кнопка выхода появилась
  await expect(
    page.getByRole('button', { name: 'Выйти' })
  ).toBeVisible();

  // 5. Выполняем выход
  await page.getByRole('button', { name: 'Выйти' }).click();

  // 6. Проверяем возвращение к форме входа
  await expect(
    page.getByRole('textbox', { name: 'ФИО' })
  ).toBeVisible();

  await expect(
    page.getByRole('textbox', { name: 'Группа' })
  ).toBeVisible();
});
