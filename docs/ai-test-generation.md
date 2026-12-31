# AI-assisted test generation

Two modes, same goal: turn a user story into a reviewable Playwright spec
that follows this repo's conventions.

## Mode 1: deterministic skeleton (no API key)

```bash
npm run generate:test -- examples/user-story.example.md
# -> tests/ui/apply-a-discount-code-at-checkout.spec.ts
npm run generate:test -- story.md --print   # preview without writing
```

The generator (`src/ai/test-generator.ts`) parses the story title,
As-a/I-want/So-that lines and the acceptance-criteria list, then emits one
test per criterion wired to `src/fixtures/test`. Output is deterministic:
same story in, same spec out. You fill in the Arrange/Act/Assert steps using
Page Objects from `src/pages`.

Story format:

```markdown
# Short title

As a <role>
I want <goal>
So that <benefit>

## Acceptance Criteria
- Given ..., when ..., then ...
- Another criterion
```

## Mode 2: LLM generation (optional)

```bash
cp .env.example .env   # set LLM_API_KEY (and optionally LLM_BASE_URL / LLM_MODEL)
npm run generate:test -- story.md --llm
```

This sends the story with the prompt templates in `src/ai/prompts.ts` to any
OpenAI-compatible chat-completions endpoint. The system prompt pins the house
rules: use existing Page Objects, prefer `data-test`/role/label locators, no
XPath, no fixed sleeps, every test asserts user-visible behaviour. The same
prompts work pasted into any AI assistant or MCP-connected agent if you do
not want to wire an API key.

## Review checklist for generated tests

Generated code is a draft, whichever mode produced it:

- [ ] Each acceptance criterion maps to exactly one test, and the test name
      says what behaviour is verified.
- [ ] Locators come from Page Objects; no invented selectors.
- [ ] Assertions check user-visible outcomes, not implementation details.
- [ ] Test data lives in `src/data`; no credentials in the spec.
- [ ] The test fails when the feature is broken (try it once by hand).
- [ ] `npm run typecheck` and the new spec pass locally before committing.
