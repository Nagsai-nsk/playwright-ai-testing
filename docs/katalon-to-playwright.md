# Katalon → Playwright migration notes

Notes from leading a Katalon Studio to Playwright (TypeScript) migration.
This repo is the shape the migrated suites converge on.

## Concept mapping

| Katalon | Playwright equivalent | Notes |
|---|---|---|
| Test Object repository | Page Objects (`src/pages`) | Locators in code, reviewed in PRs — no binary object files |
| Test Case (Groovy) | Spec file (`tests/ui/*.spec.ts`) | Plain TypeScript; full IDE refactoring support |
| Custom Keywords | Fixtures + helper modules (`src/fixtures`, `src/ai`) | Fixtures inject ready-made Page Objects per test |
| Test Suite / Suite Collection | Projects + `--grep` tags (`@smoke`) | One config, tag-based selection |
| Profiles / execution variables | Environment variables (`.env`) | `BASE_URL`, credentials, API endpoints |
| `WebUI.waitForElementVisible` | Auto-waiting + web-first assertions | Delete most explicit waits; they become `expect(locator)` |
| `WebUI.delay` | Nothing — remove it | Fixed sleeps are the top flake source after migration |
| Object spy XPath/CSS | `getByTestId` / `getByRole` / `getByLabel` | Re-record locators user-first; see locator-strategy.md |
| Built-in reports | HTML reporter + trace viewer | Traces replace screenshot-only debugging |
| Katalon Recorder | `npx playwright codegen` | Useful for a first draft; always refactor into Page Objects |

## Migration order that worked

1. **Inventory first.** Count test cases by business flow, not by file.
   Dead and duplicate Katalon cases are common; migrate coverage, not files.
2. **Stand up the skeleton.** Config, fixtures, Page Objects for the top
   three flows, CI running Chromium only. Prove the pipeline before volume.
3. **Migrate by risk.** Smoke/regression-critical flows first; long-tail
   cases last, and some never (covered better by API tests).
4. **Convert waits, not just steps.** The mechanical Groovy-to-TypeScript
   translation is easy; removing `delay` calls and asserting properly is
   where stability comes from.
5. **Run in parallel, then cut over.** Keep Katalon green while Playwright
   coverage grows; retire a Katalon suite only when its Playwright twin has
   run stable in CI for a couple of weeks.
6. **Add AI assists last.** Self-healing locators and story-to-spec
   generation (see the other docs) pay off once the foundation is boring.

## Pitfalls

- Migrating XPath object repositories as-is imports Katalon's flakiness into
  Playwright. Re-locate with `data-test`/role/label during the move.
- One giant spec file per Katalon suite kills parallelism. Split by
  behaviour; Playwright parallelises per file/test.
- Sharing one logged-in browser across tests (Katalon style) causes
  order-dependence. Playwright's isolated contexts + fixtures fix this —
  use them.
