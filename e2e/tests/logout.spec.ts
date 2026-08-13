import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { ProductsPage } from '../pages/ProductsPage';

test.describe('Logout', () => {
  test('logout destroys session and redirects to login', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.login('demo', 'demo123');

    const productsPage = new ProductsPage(page);
    await expect(page).toHaveURL('/products');
    await productsPage.logout();

    await expect(page).toHaveURL('/login');
  });

  test('products page is inaccessible after logout', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.login('demo', 'demo123');

    const productsPage = new ProductsPage(page);
    await productsPage.logout();
    await expect(page).toHaveURL('/login');

    await productsPage.goto();
    await expect(page).toHaveURL('/login');
  });
});
