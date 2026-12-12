import { test, expect } from '@playwright/test'

test('публичная версия по HTTPS показывает вход и не подменяет облако локальным режимом', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', error => errors.push(error.message))
  const response = await page.goto('./')
  expect(response?.ok()).toBeTruthy()
  expect(new URL(page.url()).protocol).toBe('https:')
  await expect(page.getByRole('heading', { name: 'С возвращением', exact: true })).toBeVisible()
  await expect(page.getByLabel('Email', { exact: true })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Войти', exact: true })).toBeVisible()
  await expect(page.getByText('Сейчас работает локальный режим.', { exact: false })).toHaveCount(0)
  expect(errors).toEqual([])
})
