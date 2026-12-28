
import { test, expect } from '@playwright/test';
import { studentName, studentGroup } from './test-data';

test('TC-01: вход и выход из учебного пространства', async ({ page }) => {
  // 1. Открываем главную страницу магазина
  await page.goto('/');

  // 2. Заполняем данные пользователя
  await page.getByRole('textbox', { name: 'ФИО' })
    .fill(studentName);

  await page.getByRole('textbox', { name: 'Группа' })
    .fill(studentGroup);

  // 3. Выполняем вход
  await page.getByRole('button', { name: 'Войти в магазин' })
    .click();

  // 4. Проверяем успешный вход
  await expect(
    page.getByRole('button', { name: 'Несуществующая кнопка' })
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
