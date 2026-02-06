import { test, expect } from '@playwright/test';

test('renders main layout panels', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByText('YouTube')).toBeVisible();
  await expect(page.getByText('Яндекс Карты')).toBeVisible();
  await expect(page.getByRole('button', { name: /Полный экран/i })).toBeVisible();
});
