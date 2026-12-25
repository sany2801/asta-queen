import { chromium, expect } from '@playwright/test'
import { mkdir } from 'node:fs/promises'

const browser = await chromium.launch({ channel: 'chrome', headless: true })
const baseURL = process.env.TEST_BASE_URL || 'http://127.0.0.1:5173'
const routes = ['/', '/catalog', '/product/tsvetenie', '/about', '/care', '/favorites']
const widths = [320, 360, 375, 390, 430, 640, 641, 768, 800, 801, 1024, 1440, 1920]
const errors = []

async function checkWidth(page, label) {
  const size = await page.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    content: document.documentElement.scrollWidth,
  }))
  expect(size.content, label + ' has horizontal overflow').toBeLessThanOrEqual(size.viewport)
}

try {
  for (const width of widths) {
    const page = await browser.newPage({
      viewport: { width, height: 844 },
      deviceScaleFactor: 1,
      isMobile: width <= 800,
      hasTouch: width <= 800,
    })
    page.on('pageerror', (error) => errors.push(width + ': ' + error.message))
    for (const route of routes) {
      await page.goto(baseURL + route)
      await page.evaluate(() => document.fonts.ready)
      await checkWidth(page, width + ' ' + route)
    }
    await page.close()
    console.log('Layout OK:', width)
  }

  const page = await browser.newPage({ viewport: { width: 320, height: 720 }, isMobile: true, hasTouch: true })
  page.on('pageerror', (error) => errors.push(error.message))
  await page.goto(baseURL)
  await page.getByRole('button', { name: 'Меню' }).click()
  await page.getByRole('link', { name: 'Коллекция' }).first().click()
  await expect(page).toHaveURL(/\/catalog$/)
  await page.getByRole('button', { name: 'Фильтры' }).click()
  await expect(page.getByRole('button', { name: 'Скрыть фильтры' })).toHaveAttribute('aria-expanded', 'true')
  await page.getByLabel('Эпоксидная смола').check()
  await checkWidth(page, 'Open filters')
  await page.getByRole('button', { name: 'Сбросить фильтры' }).click()
  await page.getByRole('button', { name: 'Скрыть фильтры' }).click()
  await page.getByRole('button', { name: 'Серьги', exact: true }).click()
  await expect(page.locator('.product-card')).toHaveCount(3)
  await page.getByLabel('Сортировка').selectOption('asc')
  await expect(page.locator('.product-card').first()).toContainText('Цветение')
  await page.getByRole('button', { name: 'В избранное' }).first().click()
  await page.getByRole('link', { name: 'Серьги «Цветение»' }).first().click()
  await expect(page).toHaveURL(/\/product\/tsvetenie$/)
  await page.getByRole('button', { name: 'Фото 2' }).click()
  await expect(page.getByRole('button', { name: 'Фото 2' })).toHaveClass('selected')
  await page.getByText('Уход за украшением', { exact: true }).click()
  await expect(page.getByText('Подробнее об уходе')).toBeVisible()
  await page.getByRole('button', { name: 'Поиск' }).click()
  await page.getByRole('textbox', { name: 'Название украшения' }).fill('Ромашка')
  await page.getByRole('link', { name: 'Подвеска «Ромашка»' }).click()
  await expect(page).toHaveURL(/\/product\/romashka$/)
  await page.getByRole('button', { name: 'Меню' }).click()
  await page.getByRole('link', { name: /Избранное/ }).click()
  await expect(page.locator('.product-card')).toHaveCount(1)
  await checkWidth(page, 'Favorites')
  await page.close()
  expect(errors).toEqual([])

  if (process.env.MOBILE_SCREENSHOTS === '1') {
    await mkdir('work/mobile-check', { recursive: true })
    const preview = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true })
    for (const route of routes) {
      await preview.goto(baseURL + route)
      await preview.evaluate(() => document.fonts.ready)
      await preview.screenshot({ path: 'work/mobile-check/' + (route === '/' ? 'home' : route.slice(1).replaceAll('/', '-')) + '-viewport.png' })
    }
    await preview.close()
  }
  console.log('Mobile navigation, filters, sorting, gallery, search and favorites OK')
} finally {
  await browser.close()
}
