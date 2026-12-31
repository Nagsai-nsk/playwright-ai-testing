import type { Locator, Page } from '@playwright/test';
import { clickHealed } from '../ai/self-healing';

/** Shared header shown on every authenticated SauceDemo page. */
export class Header {
  constructor(private readonly page: Page) {}

  get cartBadge(): Locator {
    return this.page.getByTestId('shopping-cart-badge');
  }

  async openCart(): Promise<void> {
    await clickHealed(this.page, {
      description: 'shopping cart link',
      primary: { strategy: 'test-id', value: 'shopping-cart-link' },
      fallbacks: [{ strategy: 'css', value: '.shopping_cart_link' }],
    });
  }

  async logout(): Promise<void> {
    await this.page.getByRole('button', { name: 'Open Menu' }).click();
    await this.page.getByTestId('logout-sidebar-link').click();
  }
}
