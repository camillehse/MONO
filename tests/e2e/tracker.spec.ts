import { test, expect } from '@playwright/test'

test.beforeEach(async ({ page }) => { await page.goto('./') })

test('smoke: стартовый экран, календарь и график открываются', async ({ page }) => {
  await expect(page.getByRole('heading', { name: 'Мои привычки', exact: true })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Календарь привычек' })).toBeVisible()
  await expect(page.getByRole('button', { name: '30 дней', exact: true })).toBeVisible()
})

test('создание, выполнение один раз в день и сохранение после обновления', async ({ page }) => {
  await page.getByRole('button', { name: 'Добавить привычку', exact: true }).first().click()
  await page.getByLabel('Название привычки', { exact: true }).fill('Зарядка 10 минут')
  await page.getByRole('button', { name: 'Создать', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Зарядка 10 минут', exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'Выполнено сегодня', exact: true }).click()
  await expect(page.getByRole('button', { name: 'Сегодня выполнено', exact: true })).toBeDisabled()
  await page.reload()
  await expect(page.getByRole('heading', { name: 'Зарядка 10 минут', exact: true })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Сегодня выполнено', exact: true })).toBeDisabled()
  await expect(page.getByRole('progressbar')).toHaveAttribute('aria-valuetext', '1 из 7')
})

test('пробельное название отклоняется', async ({ page }) => {
  await page.getByRole('button', { name: 'Добавить привычку', exact: true }).first().click()
  await page.getByLabel('Название привычки', { exact: true }).fill('   ')
  await page.getByRole('button', { name: 'Создать', exact: true }).click()
  await expect(page.getByRole('alert')).toHaveText('Введи название привычки.')
  await expect(page.getByRole('dialog')).toBeVisible()
  await expect(page.getByRole('progressbar')).toHaveCount(0)
})

test('отмена удаления сохраняет запись, подтверждение удаляет её', async ({ page }) => {
  await page.getByRole('button', { name: 'Добавить привычку', exact: true }).first().click()
  await page.getByLabel('Название привычки', { exact: true }).fill('Тест удаления')
  await page.getByRole('button', { name: 'Создать', exact: true }).click()
  await page.getByRole('button', { name: 'Удалить привычку «Тест удаления»', exact: true }).click()
  await page.getByRole('button', { name: 'Отмена', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Тест удаления', exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'Удалить привычку «Тест удаления»', exact: true }).click()
  await page.getByRole('button', { name: 'Удалить привычку', exact: true }).click()
  await page.reload()
  await expect(page.getByRole('heading', { name: 'Пока нет привычек', exact: true })).toBeVisible()
})
