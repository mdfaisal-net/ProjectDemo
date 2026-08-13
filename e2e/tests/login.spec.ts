import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { ProductsPage } from '../pages/ProductsPage';

test.describe('Login', () => {
  test('valid credentials redirect to products page', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.login('demo', 'demo123');

    await expect(page).toHaveURL('/products');
    const productsPage = new ProductsPage(page);
    await expect(productsPage.welcomeText).toHaveText('Welcome, demo');
  });

  test('invalid password shows error and stays on login page', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.login('demo', 'wrong-password');

    await expect(page).toHaveURL('/login');
    await expect(loginPage.errorMessage).toHaveText('Invalid username or password.');
  });

  test('missing username and password shows validation error', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    // Bypass client-side "required" validation by posting directly.
    await page.evaluate(() => {
      const form = document.querySelector('form') as HTMLFormElement;
      form.removeAttribute('novalidate');
      const username = document.querySelector('#username') as HTMLInputElement;
      const password = document.querySelector('#password') as HTMLInputElement;
      username.removeAttribute('required');
      password.removeAttribute('required');
    });
    await loginPage.submitButton.click();

    await expect(page).toHaveURL('/login');
    await expect(loginPage.errorMessage).toHaveText('Username and password are required.');
  });

  test('already authenticated session visiting login redirects to products', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.login('demo', 'demo123');
    await expect(page).toHaveURL('/products');

    await loginPage.goto();
    await expect(page).toHaveURL('/products');
  });
});
