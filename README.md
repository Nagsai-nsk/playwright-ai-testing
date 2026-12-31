# Playwright AI Testing

A hands-on Playwright (TypeScript) framework with AI-assisted utilities:
**self-healing locators** that absorb locator churn without hiding it, and
**story-to-spec test generation** that turns user stories into reviewable
Playwright skeletons — deterministically, or via an optional LLM hook.

Built by **Naga Sai Kumar Chittiprolu**, Senior SDET / Automation Framework
Architect (10+ years), from real Katalon → Playwright migration experience.
For the multi-agent counterpart (planner/explorer/generator/executor agents
with MCP), see
[ai-testing-agent-framework](https://github.com/Nagsai-nsk/ai-testing-agent-framework).

## Features

- **Page Object Model** for SauceDemo with typed fixtures — specs read as
  behaviour, locators live in one place (`src/pages`, `src/fixtures`).
- **Self-healing locators** (`src/ai/self-healing.ts`): primary `data-test`
  strategy plus role/label/placeholder/CSS fallbacks. Every heal is logged
  to `artifacts/healing-log.json` so broken primaries get fixed, not hidden.
- **AI test generation** (`src/ai/test-generator.ts`): user-story markdown →
  spec skeleton, one test per acceptance criterion. No API key needed;
  optional `--llm` mode uses the prompt templates in `src/ai/prompts.ts`
  with any OpenAI-compatible endpoint.
- **UI + API coverage**: SauceDemo login/inventory/cart/checkout flows, plus
  DummyJSON API tests with schema-ish assertions via Playwright `request`.
- **CI ready**: GitHub Actions workflow with typecheck, Chromium run, and
  HTML report + healing log uploaded as artifacts.

## Project structure

```
src/
  pages/       Page Objects (Login, Inventory, Cart, Checkout, Header)
  fixtures/    Custom fixtures: Page Objects + authenticated session
  data/        Users, products, checkout info, API config
  ai/          self-healing.ts, test-generator.ts, prompts.ts
tests/
  ui/          SauceDemo specs (login, inventory, checkout, self-healing demo)
  api/         DummyJSON specs (products, auth)
  unit/        Generator parser/emitter tests
docs/          Self-healing, AI generation workflow, locator strategy,
               Katalon → Playwright migration notes
examples/      Sample user story for the generator
```

## Setup

Requires Node.js 20+.

```bash
npm install
npx playwright install chromium   # add firefox webkit for all browsers
cp .env.example .env              # optional; defaults target the public demos
```

Defaults run against [SauceDemo](https://www.saucedemo.com) (public demo
credentials `standard_user` / `secret_sauce`, printed on its login page) and
[DummyJSON](https://dummyjson.com). Override `BASE_URL`, `API_BASE_URL`,
`SAUCE_USERNAME`, `SAUCE_PASSWORD` to point at your own environments.

## Run

```bash
npm test                 # full suite on Chromium
npm run test:ui          # UI specs only
npm run test:api         # API specs only
npm run test:unit        # generator unit tests
npm run test:smoke       # @smoke tagged tests
npm run test:all-browsers
npm run test:headed
npm run typecheck
npm run report           # open the HTML report
```

## AI features

### Self-healing locators

```ts
await fillHealed(page, {
  description: 'username field',
  primary: { strategy: 'test-id', value: 'username' },
  fallbacks: [{ strategy: 'placeholder', value: 'Username' }],
}, username);
```

If the primary breaks, the fallback keeps the test green and the heal is
logged. Review with `npm run healing:report`, then fix the primary.
Details and rules: [docs/self-healing.md](docs/self-healing.md).

### Test generation

```bash
npm run generate:test -- examples/user-story.example.md
npm run generate:test -- story.md --print   # preview
npm run generate:test -- story.md --llm     # needs LLM_API_KEY in .env
```

Workflow and review checklist:
[docs/ai-test-generation.md](docs/ai-test-generation.md).

## Docs

- [Self-healing locators](docs/self-healing.md)
- [AI-assisted test generation](docs/ai-test-generation.md)
- [Locator strategy](docs/locator-strategy.md)
- [Katalon → Playwright migration notes](docs/katalon-to-playwright.md)

## Roadmap

- [ ] Visual comparison tests with Playwright screenshots
- [ ] Accessibility checks with `@axe-core/playwright`
- [ ] Healing-log trend report (heal rate per release) in CI
- [ ] Generator: emit Page Object stubs for unknown pages in a story
- [ ] Contract tests for the API suite

## License

MIT © Naga Sai Kumar Chittiprolu
