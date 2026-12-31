import type { Locator, Page } from '@playwright/test';
import type { Product } from '../data/test-data';

export class CartPage {
  constructor(private readonly page: Page) {}

  get items(): Locator {
    return this.page.getByTestId('inventory-item');
  }

  itemByName(name: string): Locator {
    return this.items.filter({ hasText: name });
  }

  async goto(): Promise<void> {
    await this.page.goto('/cart.html');
  }

  async remove(product: Product): Promise<void> {
    await this.page.getByTestId(`remove-${product.slug}`).click();
  }

  async continueShopping(): Promise<void> {
    await this.page.getByTestId('continue-shopping').click();
  }

  async checkout(): Promise<void> {
    await this.page.getByTestId('checkout').click();
  }
}
