import { type Locator, type Page } from '@playwright/test';

export class ProductsPage {
  readonly page: Page;
  readonly welcomeText: Locator;
  readonly productGrid: Locator;
  readonly productCards: Locator;
  readonly logoutButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.welcomeText = page.locator('.topbar-right span');
    this.productGrid = page.locator('.product-grid');
    this.productCards = page.locator('.product-card');
    this.logoutButton = page.getByRole('button', { name: 'Log out' });
  }

  async goto() {
    await this.page.goto('/products');
  }

  async logout() {
    await this.logoutButton.click();
  }

  async getProductCount() {
    return this.productCards.count();
  }

  async getProductNames() {
    return this.productCards.locator('h3').allTextContents();
  }
}
