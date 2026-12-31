import type { Locator, Page } from '@playwright/test';
import { clickHealed, fillHealed } from '../ai/self-healing';

/**
 * SauceDemo login page. Key fields go through the self-healing resolver:
 * data-test is primary, placeholder/role are fallbacks if the attribute
 * ever changes. See docs/self-healing.md.
 */
export class LoginPage {
  constructor(private readonly page: Page) {}

  get errorMessage(): Locator {
    return this.page.getByTestId('error');
  }

  async goto(): Promise<void> {
    await this.page.goto('/');
  }

  async login(username: string, password: string): Promise<void> {
    await fillHealed(
      this.page,
      {
        description: 'username field',
        primary: { strategy: 'test-id', value: 'username' },
        fallbacks: [{ strategy: 'placeholder', value: 'Username' }],
      },
      username,
    );
    await fillHealed(
      this.page,
      {
        description: 'password field',
        primary: { strategy: 'test-id', value: 'password' },
        fallbacks: [{ strategy: 'placeholder', value: 'Password' }],
      },
      password,
    );
    await clickHealed(this.page, {
      description: 'login button',
      primary: { strategy: 'test-id', value: 'login-button' },
      fallbacks: [{ strategy: 'role', value: 'button', name: 'Login' }],
    });
  }
}
