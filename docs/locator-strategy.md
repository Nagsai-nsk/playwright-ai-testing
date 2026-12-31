# Locator strategy

In priority order — use the highest strategy that uniquely identifies the
element:

| Priority | Strategy | Example | Why |
|---|---|---|---|
| 1 | `data-test` attribute | `page.getByTestId('login-button')` | Purpose-built for tests; survives copy and layout changes |
| 2 | Role + accessible name | `page.getByRole('button', { name: 'Login' })` | Matches how users and assistive tech see the page |
| 3 | Label / placeholder | `page.getByLabel('Email')` | Stable for form fields, user-facing |
| 4 | Visible text | `page.getByText('Thank you for your order!')` | Good for assertions on copy; brittle for actions |
| 5 | CSS | `page.locator('.shopping_cart_link')` | Last resort; couple it to a healable fallback chain |

Rules:

- **No XPath.** It couples tests to DOM structure and is the first thing to
  break in a refactor.
- **No fixed sleeps.** Playwright auto-waits; use web-first assertions
  (`await expect(locator).toBeVisible()`) instead of `waitForTimeout`.
- **Scope before you select.** Filter a container first
  (`items.filter({ hasText: name })`), then act inside it.
- **One element, one owner.** Locators live in Page Objects (`src/pages`),
  never inline in specs, so a UI change is fixed in exactly one place.
- **Healable elements** (login, checkout form, cart link) declare fallbacks
  via `src/ai/self-healing.ts`; everything else uses a single strong locator
  so failures stay loud. See [self-healing.md](self-healing.md).

This repo sets `testIdAttribute: 'data-test'` in `playwright.config.ts`
because SauceDemo uses `data-test` rather than Playwright's default
`data-testid`.
