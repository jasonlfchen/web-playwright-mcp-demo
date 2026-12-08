import { test, expect } from '../src/fixtures/base';

test.describe('Seed — environment baseline @smoke', () => {
  test('Jack In The Box page loads', async ({ page }) => {
    await page.goto('https://www.jackinthebox.com/');
    await expect(page.getByRole('button', { name: 'Start Order' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Order Pickup' })).toBeVisible();
  });
});
