/**
 * Prompt templates for LLM-assisted test generation and locator repair.
 *
 * These are used by `test-generator.ts --llm` when an API key is configured,
 * and are equally useful pasted into any AI assistant (or an MCP-connected
 * agent) when it is not. Keeping prompts in source control means the whole
 * team generates tests the same way. See docs/ai-test-generation.md.
 */

export const TEST_GENERATION_SYSTEM_PROMPT = [
  'You are a senior SDET writing Playwright tests in TypeScript.',
  'Rules:',
  '- Use the Page Objects and fixtures provided; never invent new selectors when a Page Object method exists.',
  '- Prefer getByTestId (data-test), getByRole, getByLabel and getByText. No XPath, no fixed sleeps.',
  '- Every test asserts user-visible behaviour; no assertion-free tests.',
  '- One behaviour per test, named after the acceptance criterion it covers.',
  '- Test data comes from src/data, credentials from environment variables.',
].join('\n');

export function buildTestGenerationPrompt(storyMarkdown: string, pageObjects: string[]): string {
  return [
    'Generate a Playwright spec file for the user story below.',
    '',
    `Available Page Objects: ${pageObjects.join(', ')}`,
    'Import { test, expect } from "../../src/fixtures/test".',
    'Map each acceptance criterion to exactly one test.',
    '',
    '--- USER STORY ---',
    storyMarkdown.trim(),
  ].join('\n');
}

export function buildLocatorHealingPrompt(
  description: string,
  failedStrategies: string[],
  pageHtmlSnippet: string,
): string {
  return [
    `The locator for "${description}" broke. Failed strategies: ${failedStrategies.join(', ')}.`,
    'From the HTML snippet below, propose a new primary locator plus two fallbacks,',
    'ordered by stability: data-test first, then role + accessible name, then label/text.',
    'Reply with JSON only: {"primary": {...}, "fallbacks": [{...}, {...}]}',
    'where each entry is {"strategy": "test-id|role|label|placeholder|text|css", "value": "...", "name": "..."}.',
    '',
    '--- HTML ---',
    pageHtmlSnippet.trim(),
  ].join('\n');
}
