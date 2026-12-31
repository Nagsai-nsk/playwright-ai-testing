import { test, expect } from '../../src/fixtures/test';
import { readHealingEvents, resolveWithReport } from '../../src/ai/self-healing';

/**
 * Demonstrates self-healing: the primary test-id below is deliberately stale
 * (as if a developer renamed the attribute), so the resolver must fall back
 * to the placeholder strategy, still fill the field, and log the heal.
 */
test.describe('self-healing locators', () => {
  test('falls back when the primary locator breaks and logs the heal', async ({
    page,
    loginPage,
  }) => {
    await loginPage.goto();

    const result = await resolveWithReport(page, {
      description: 'username field (stale primary demo)',
      primary: { strategy: 'test-id', value: 'user-name-legacy' },
      fallbacks: [
        { strategy: 'placeholder', value: 'Username' },
        { strategy: 'css', value: '#user-name' },
      ],
    });

    expect(result.healed).toBe(true);
    expect(result.strategyUsed.strategy).toBe('placeholder');

    await result.locator.fill('standard_user');
    await expect(result.locator).toHaveValue('standard_user');

    await expect
      .poll(() =>
        readHealingEvents().some(
          (e) => e.description === 'username field (stale primary demo)',
        ),
      )
      .toBe(true);
  });

  test('healthy primary locator does not count as healed', async ({ page, loginPage }) => {
    await loginPage.goto();
    const result = await resolveWithReport(page, {
      description: 'login button',
      primary: { strategy: 'test-id', value: 'login-button' },
      fallbacks: [{ strategy: 'role', value: 'button', name: 'Login' }],
    });
    expect(result.healed).toBe(false);
    await expect(result.locator).toBeVisible();
  });
});
