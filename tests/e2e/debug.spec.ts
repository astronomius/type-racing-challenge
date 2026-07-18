import { test, expect } from '@playwright/test';

test('debug connection', async ({ page }) => {
  page.on('console', msg => console.log('BROWSER LOG:', msg.text()));
  page.on('pageerror', err => console.log('BROWSER ERROR:', err.message));
  
  await page.goto('/');
  await page.getByPlaceholder('Enter your name').fill('Debug');
  await page.getByRole('button', { name: 'Join Game' }).click();
  
  await expect(page.getByRole('button', { name: 'Leave Game' })).toBeVisible({ timeout: 5000 });
});
