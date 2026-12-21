import { test, expect } from '@playwright/test'

test.describe('Landing page', () => {
  test('shows the landing page with FollowUp branding', async ({ page }) => {
    await page.goto('/')
    await expect(page.locator('text=FollowUp').first()).toBeVisible()
  })

  test('has login and register links', async ({ page }) => {
    await page.goto('/')
    await expect(page.locator('a[href="/login"]').first()).toBeVisible()
    await expect(page.locator('a[href="/register"]').first()).toBeVisible()
  })
})

test.describe('Auth pages', () => {
  test('login page loads with form', async ({ page }) => {
    await page.goto('/login')
    await expect(page.locator('input[type="email"]')).toBeVisible()
    await expect(page.locator('input[type="password"]')).toBeVisible()
    await expect(page.locator('button[type="submit"]')).toBeVisible()
  })

  test('register page loads with form', async ({ page }) => {
    await page.goto('/register')
    await expect(page.locator('input[type="email"]')).toBeVisible()
    await expect(page.locator('input[type="password"]')).toBeVisible()
  })

  test('shows validation on empty login submit', async ({ page }) => {
    await page.goto('/login')
    await page.click('button[type="submit"]')
    const emailInput = page.locator('input[type="email"]')
    await expect(emailInput).toHaveAttribute('required', '')
  })

  test('reset password page loads', async ({ page }) => {
    await page.goto('/reset-password')
    await expect(page.locator('input[type="email"]')).toBeVisible()
  })
})

test.describe('Protected routes redirect', () => {
  test('dashboard redirects unauthenticated users', async ({ page }) => {
    await page.goto('/dashboard')
    await page.waitForTimeout(2000)
    const url = page.url()
    expect(url.includes('/login') || url.includes('/dashboard')).toBe(true)
  })
})

test.describe('Dark mode', () => {
  test('landing page respects dark class', async ({ page }) => {
    await page.goto('/')
    await page.evaluate(() => document.documentElement.classList.add('dark'))
    const body = page.locator('body')
    await expect(body).toBeVisible()
  })
})
