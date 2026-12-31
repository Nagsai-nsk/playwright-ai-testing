# Self-healing locators

UI tests break most often because a locator changed, not because the feature
broke. Self-healing locators in this repo (`src/ai/self-healing.ts`) absorb
that class of failure without hiding it.

## How it works

Each healable element declares a primary strategy and an ordered fallback
chain:

```ts
await fillHealed(page, {
  description: 'username field',
  primary: { strategy: 'test-id', value: 'username' },
  fallbacks: [{ strategy: 'placeholder', value: 'Username' }],
}, username);
```

`resolveLocator` waits briefly for the primary to become visible. If it does
not, each fallback is tried in order. When a fallback wins, the test keeps
running **and** a healing event is appended to `artifacts/healing-log.json`
(override with `HEALING_LOG_PATH`):

```json
{
  "timestamp": "2026-12-31T12:00:00.000Z",
  "description": "username field",
  "url": "https://www.saucedemo.com/",
  "failedStrategies": ["test-id=username"],
  "healedWith": "placeholder=Username"
}
```

Run `npm run healing:report` to review events. CI uploads the log as a build
artifact alongside the HTML report.

## Rules of engagement

1. **Healing is a safety net, not a strategy.** A healed locator is a bug
   report against your test code. Promote the winning fallback to primary
   (or restore the `data-test` attribute with the dev team) and clear the log.
2. **Fallbacks must identify the same element**, not just any element that
   happens to match. Prefer role + accessible name and label/placeholder over
   CSS, and avoid positional selectors.
3. **Never heal assertions.** Healing applies to finding elements to act on.
   If an assertion target disappears, the test should fail loudly.
4. **Watch the heal rate.** If heals spike after a release, that is a signal
   about UI churn — surface it in the test report, do not just absorb it.

## Where it is used here

- `LoginPage` — username, password, login button
- `CheckoutPage.fillDetails` — first name, last name, postal code
- `Header.openCart` — cart link
- `tests/ui/self-healing.spec.ts` — a deliberately stale primary proves the
  fallback chain and the log both work.
