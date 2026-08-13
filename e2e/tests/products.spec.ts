import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { ProductsPage } from '../pages/ProductsPage';

test.describe('Products page', () => {
  test('unauthenticated request redirects to login', async ({ page }) => {
    const productsPage = new ProductsPage(page);
    await productsPage.goto();

    await expect(page).toHaveURL('/login');
  });

  test('authenticated user sees full product grid', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.login('demo', 'demo123');

    const productsPage = new ProductsPage(page);
    await expect(page).toHaveURL('/products');
    await expect(productsPage.productGrid).toBeVisible();
    await expect(productsPage.productCards).toHaveCount(8);

    const firstCard = productsPage.productCards.first();
    await expect(firstCard.locator('h3')).not.toBeEmpty();
    await expect(firstCard.locator('.description')).not.toBeEmpty();
    await expect(firstCard.locator('.price')).toHaveText(/^\$\d+\.\d{2}$/);
  });
});
