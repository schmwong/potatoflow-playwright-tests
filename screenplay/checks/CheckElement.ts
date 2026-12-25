/**
 * @fileoverview CheckElement: atomic checks on what is on the screen: shown, absent, enabled, counted, worded
 * and carrying an attribute. They retry, so they wait for the app to settle.
 * @module checks/CheckElement
 * @category Checks
 *
 * @example
 * await actor.checks(CheckElement.of(OrdersLocators.moveBar, 'the move bar').isShown());
 */
import { expect, type Locator } from '@playwright/test';
import { BrowseTheWeb } from '../abilities/BrowseTheWeb';
import type { Actor } from '../core/Actor';
import type { Check } from '../core/Check';
import type { Target } from '../core/Target';

type Assertion = (locator: Locator, message: string) => Promise<void>;

/** The value of an attribute on every match, in page order. */
const attributeOnEvery = (locator: Locator, name: string): Promise<(string | null)[]> =>
  locator.evaluateAll((nodes, attribute) => nodes.map((node) => node.getAttribute(attribute)), name);

export class CheckElement implements Check {
  private constructor(
    private readonly target: Target,
    private readonly what: string,
    private readonly sentence: string,
    private readonly assertion: Assertion,
  ) {}

  static of(target: Target, what: string) {
    const make = (sentence: string, assertion: Assertion): CheckElement => new CheckElement(target, what, sentence, assertion);
    return {
      isShown: (): CheckElement => make('is shown', (locator, message) => expect(locator.first(), message).toBeVisible()),
      isAbsent: (): CheckElement => make('is not on the screen', (locator, message) => expect(locator, message).toHaveCount(0)),
      isEnabled: (): CheckElement => make('is enabled', (locator, message) => expect(locator.first(), message).toBeEnabled()),
      isDisabled: (): CheckElement => make('is disabled', (locator, message) => expect(locator.first(), message).toBeDisabled()),
      hasCount: (count: number): CheckElement => make(`is on the screen ${count} time(s)`, (locator, message) => expect(locator, message).toHaveCount(count)),
      /** The first match, a box to type in, holds this value (or matches this pattern). */
      hasValue: (value: string | RegExp): CheckElement => make('holds the value expected', (locator, message) => expect(locator.first(), message).toHaveValue(value)),
      /** The first match, a radio button or a check box, is selected. */
      isChecked: (): CheckElement => make('is selected', (locator, message) => expect(locator.first(), message).toBeChecked()),
      /** The first match has the keyboard focus. */
      isFocused: (): CheckElement => make('has the focus', (locator, message) => expect(locator.first(), message).toBeFocused()),
      /** The first match shows these words (or matches this pattern). */
      hasText: (words: string | RegExp): CheckElement => make('shows the words expected', (locator, message) => expect(locator.first(), message).toContainText(words)),
      /** The first match carries the attribute with this value. */
      hasAttribute: (name: string, value: string | RegExp): CheckElement =>
        make(`has ${name} as expected`, (locator, message) => expect(locator.first(), message).toHaveAttribute(name, value)),
      /** At least one match, and every match carries the attribute (any value), such as `inert`. */
      everyCarries: (name: string): CheckElement =>
        make(`carries ${name} on every match`, async (locator, message) => {
          await expect.poll(async () => {
            const values = await attributeOnEvery(locator, name);
            return values.length > 0 && values.every((value) => value !== null);
          }, { message }).toBe(true);
        }),
      /** At least one match, and every match has the attribute with this value. */
      everyHasAttribute: (name: string, value: string): CheckElement =>
        make(`has ${name} as expected on every match`, async (locator, message) => {
          await expect.poll(async () => {
            const values = await attributeOnEvery(locator, name);
            return values.length > 0 && values.every((found) => found === value);
          }, { message }).toBe(true);
        }),
      /** At least one match, and no match has the attribute with this value. */
      noneHasAttribute: (name: string, value: string): CheckElement =>
        make(`has ${name} as expected on no match`, async (locator, message) => {
          await expect.poll(async () => {
            const values = await attributeOnEvery(locator, name);
            return values.length > 0 && !values.some((found) => found === value);
          }, { message }).toBe(true);
        }),
      /** No match has the attribute with this value (an empty list passes). */
      noMatchHasAttribute: (name: string, value: string): CheckElement =>
        make(`has ${name} as expected on no match`, async (locator, message) => {
          await expect.poll(async () => !(await attributeOnEvery(locator, name)).some((found) => found === value), { message }).toBe(true);
        }),
      /** Every match is read in page order, and the attribute of each is exactly this list (as many matches as values). */
      haveAttributes: (name: string, values: string[]): CheckElement =>
        make(`has ${name} as expected on each match, in this order`, async (locator, message) => {
          await expect.poll(async () => {
            const found = await attributeOnEvery(locator, name);
            return found.length === values.length && found.every((value, n) => value === values[n]);
          }, { message }).toBe(true);
        }),
      /** The first match's words do not match the pattern, counting how often it occurs rather than quoting it. */
      doesNotShow: (pattern: RegExp): CheckElement =>
        make('does not show the words refused', (locator, message) => expect(locator.first(), message).not.toContainText(pattern)),
    };
  }

  getStepName(): string {
    return `Check that ${this.what} ${this.sentence}`;
  }

  async performedBy(actor: Actor): Promise<void> {
    const locator = this.target(actor.abilityTo(BrowseTheWeb).getPage());
    await this.assertion(locator, `Expected ${this.what} ${this.sentence}`);
  }
}
