import { expect, test, type Page } from '@playwright/test'

test('live welcome and remembered language', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', error => errors.push(error.message))
  await page.goto('/')
  await expect(page.getByRole('heading')).toHaveText('Galactic Gaucho')
  await expect(page.getByText(/Gauchos versus aliens/)).toBeVisible()
  await expect(page.locator('canvas')).toBeVisible()
  await expect.poll(() => page.evaluate(() => !!document.querySelector('canvas')?.getContext('webgl2'))).toBe(true)
  await page.getByRole('button', { name: 'ES' }).click()
  await expect(page.getByText(/Gauchos contra alienígenas/)).toBeVisible()
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('lang', 'es')
  await page.getByRole('button', { name: 'EN' }).click()
  await expect(page.getByText(/Gauchos versus aliens/)).toBeVisible()
  expect(errors).toEqual([])
})

async function checkStill(page: Page) {
  await page.goto('/')
  await expect(page.getByRole('heading')).toBeVisible()
  await expect(page.locator('canvas')).toHaveCount(0)
  await expect(page.getByRole('img')).toHaveCSS('background-image', /welcome\.jpg/)
  expect(await page.evaluate(async () => {
    const still = new Image()
    still.src = '/welcome.jpg'
    await still.decode()
    return [still.naturalWidth, still.naturalHeight]
  })).toEqual([1200, 630])
}

test('reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await checkStill(page)
})

test('WebGL unavailable', async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', { value: () => null }))
  await checkStill(page)
})
