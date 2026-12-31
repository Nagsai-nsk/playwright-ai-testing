import type { Locator, Page } from '@playwright/test';
import { fillHealed } from '../ai/self-healing';

export interface CheckoutDetails {
  firstName: string;
  lastName: string;
  postalCode: string;
}

export class CheckoutPage {
  constructor(private readonly page: Page) {}

  get errorMessage(): Locator {
    return this.page.getByTestId('error');
  }

  get subtotalLabel(): Locator {
    return this.page.getByTestId('subtotal-label');
  }

  get taxLabel(): Locator {
    return this.page.getByTestId('tax-label');
  }

  get totalLabel(): Locator {
    return this.page.getByTestId('total-label');
  }

  get completeHeader(): Locator {
    return this.page.getByTestId('complete-header');
  }

  /** Step one: customer information. Fields use self-healing locators. */
  async fillDetails(details: CheckoutDetails): Promise<void> {
    await fillHealed(
      this.page,
      {
        description: 'checkout first name',
        primary: { strategy: 'test-id', value: 'firstName' },
        fallbacks: [{ strategy: 'placeholder', value: 'First Name' }],
      },
      details.firstName,
    );
    await fillHealed(
      this.page,
      {
        description: 'checkout last name',
        primary: { strategy: 'test-id', value: 'lastName' },
        fallbacks: [{ strategy: 'placeholder', value: 'Last Name' }],
      },
      details.lastName,
    );
    await fillHealed(
      this.page,
      {
        description: 'checkout postal code',
        primary: { strategy: 'test-id', value: 'postalCode' },
        fallbacks: [{ strategy: 'placeholder', value: 'Zip/Postal Code' }],
      },
      details.postalCode,
    );
  }

  async continueToOverview(): Promise<void> {
    await this.page.getByTestId('continue').click();
  }

  async finish(): Promise<void> {
    await this.page.getByTestId('finish').click();
  }

  async cancel(): Promise<void> {
    await this.page.getByTestId('cancel').click();
  }

  private async amount(label: Locator): Promise<number> {
    const text = await label.textContent();
    return Number.parseFloat((text ?? '').replace(/[^0-9.]/g, ''));
  }

  subtotal(): Promise<number> {
    return this.amount(this.subtotalLabel);
  }

  tax(): Promise<number> {
    return this.amount(this.taxLabel);
  }

  total(): Promise<number> {
    return this.amount(this.totalLabel);
  }
}
