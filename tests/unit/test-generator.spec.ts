import { test, expect } from '@playwright/test';
import { generateSpec, parseUserStory } from '../../src/ai/test-generator';

const storyMarkdown = `# Password reset

As a registered user
I want to reset my password by email
So that I can regain access to my account

## Acceptance Criteria
- Given a registered email, when I request a reset, then a reset link is sent
- Given an expired reset link, when I open it, then I see an expiry message
- The reset form rejects passwords shorter than 8 characters
`;

test.describe('test generator', () => {
  test('parses title, story lines and acceptance criteria', () => {
    const story = parseUserStory(storyMarkdown);
    expect(story.title).toBe('Password reset');
    expect(story.role).toBe('registered user');
    expect(story.goal).toBe('to reset my password by email');
    expect(story.acceptanceCriteria).toHaveLength(3);
  });

  test('generates one test per acceptance criterion', () => {
    const spec = generateSpec(parseUserStory(storyMarkdown));
    expect(spec).toContain("test.describe('Password reset'");
    expect(spec.match(/^\s{2}test\(/gm)).toHaveLength(3);
    expect(spec).toContain("from '../../src/fixtures/test'");
  });

  test('falls back to a happy-path test when no criteria are listed', () => {
    const spec = generateSpec(parseUserStory('# Quick check\n'));
    expect(spec).toContain('the happy path works end to end');
  });
});
