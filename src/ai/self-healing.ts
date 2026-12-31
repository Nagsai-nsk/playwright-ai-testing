import type { Locator, Page } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';

/**
 * Self-healing locators.
 *
 * A `HealableLocator` declares a primary locator strategy plus an ordered
 * chain of fallbacks. `resolveLocator` tries the primary first; if it does
 * not become visible in time, each fallback is tried in order. When a
 * fallback wins, a healing event is appended to the healing log so the
 * broken primary can be fixed in code instead of silently rotting.
 *
 * Healing is a safety net, not a substitute for stable locators: review
 * `npm run healing:report` regularly and promote healed strategies.
 * See docs/self-healing.md.
 */

export type LocatorStrategy =
  | 'test-id'
  | 'role'
  | 'label'
  | 'placeholder'
  | 'text'
  | 'css';

export interface LocatorDescriptor {
  strategy: LocatorStrategy;
  /** test-id / label / placeholder / text / css selector, or the ARIA role for `role`. */
  value: string;
  /** Accessible name, used with the `role` strategy. */
  name?: string;
  exact?: boolean;
}

export interface HealableLocator {
  /** Human-readable element name, used in logs and error messages. */
  description: string;
  primary: LocatorDescriptor;
  fallbacks: LocatorDescriptor[];
}

export interface HealingEvent {
  timestamp: string;
  description: string;
  url: string;
  failedStrategies: string[];
  healedWith: string;
}

export interface ResolveResult {
  locator: Locator;
  healed: boolean;
  strategyUsed: LocatorDescriptor;
}

export function describeDescriptor(d: LocatorDescriptor): string {
  return d.name ? `${d.strategy}=${d.value}[name="${d.name}"]` : `${d.strategy}=${d.value}`;
}

export function buildLocator(page: Page, d: LocatorDescriptor): Locator {
  switch (d.strategy) {
    case 'test-id':
      return page.getByTestId(d.value);
    case 'role':
      return page.getByRole(d.value as Parameters<Page['getByRole']>[0], {
        name: d.name,
        exact: d.exact,
      });
    case 'label':
      return page.getByLabel(d.value, { exact: d.exact });
    case 'placeholder':
      return page.getByPlaceholder(d.value, { exact: d.exact });
    case 'text':
      return page.getByText(d.value, { exact: d.exact });
    case 'css':
      return page.locator(d.value);
  }
}

export function healingLogPath(): string {
  return process.env.HEALING_LOG_PATH ?? path.join('artifacts', 'healing-log.json');
}

export function readHealingEvents(logPath = healingLogPath()): HealingEvent[] {
  try {
    const parsed: unknown = JSON.parse(fs.readFileSync(logPath, 'utf8'));
    return Array.isArray(parsed) ? (parsed as HealingEvent[]) : [];
  } catch {
    return [];
  }
}

function logHealingEvent(event: HealingEvent): void {
  const logPath = healingLogPath();
  fs.mkdirSync(path.dirname(logPath), { recursive: true });
  const events = readHealingEvents(logPath);
  events.push(event);
  fs.writeFileSync(logPath, `${JSON.stringify(events, null, 2)}\n`);
}

export interface ResolveOptions {
  /** How long each strategy gets to become visible before trying the next. */
  timeoutPerStrategyMs?: number;
}

/**
 * Resolve a healable locator, trying the primary strategy first and then
 * each fallback. Throws with the full list of tried strategies if none work.
 */
export async function resolveWithReport(
  page: Page,
  spec: HealableLocator,
  options: ResolveOptions = {},
): Promise<ResolveResult> {
  const timeout = options.timeoutPerStrategyMs ?? 1_500;
  const chain = [spec.primary, ...spec.fallbacks];
  const failed: string[] = [];

  for (const [index, descriptor] of chain.entries()) {
    const locator = buildLocator(page, descriptor).first();
    try {
      await locator.waitFor({ state: 'visible', timeout });
    } catch {
      failed.push(describeDescriptor(descriptor));
      continue;
    }
    const healed = index > 0;
    if (healed) {
      logHealingEvent({
        timestamp: new Date().toISOString(),
        description: spec.description,
        url: page.url(),
        failedStrategies: failed,
        healedWith: describeDescriptor(descriptor),
      });
    }
    return { locator, healed, strategyUsed: descriptor };
  }

  throw new Error(
    `Could not resolve "${spec.description}" on ${page.url()}. Tried: ${failed.join(', ')}`,
  );
}

export async function resolveLocator(
  page: Page,
  spec: HealableLocator,
  options?: ResolveOptions,
): Promise<Locator> {
  return (await resolveWithReport(page, spec, options)).locator;
}

export async function fillHealed(
  page: Page,
  spec: HealableLocator,
  value: string,
  options?: ResolveOptions,
): Promise<void> {
  await (await resolveLocator(page, spec, options)).fill(value);
}

export async function clickHealed(
  page: Page,
  spec: HealableLocator,
  options?: ResolveOptions,
): Promise<void> {
  await (await resolveLocator(page, spec, options)).click();
}
