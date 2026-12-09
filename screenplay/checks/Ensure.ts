/**
 * @fileoverview Checks: verifications that retry until the page agrees (web-first assertions).
 * @module checks/Ensure
 *
 * `expect(locator)` waits for the page; a Question plus a plain `expect` does not. Use a check for a
 * state that settles (a screen is shown, a card is dimmed) and a question for a number or a string that
 * is read once. The failure message names what was expected in words; it never prints page text.
 */
import { expect } from '@playwright/test';
import type { Actor } from '../core/Actor';
import type { Check, Question, Target } from '../core/types';
import { BrowseTheWeb } from '../abilities/BrowseTheWeb';

class Verification implements Check {
  constructor(
    private readonly sentence: string,
    private readonly verify: (actor: Actor) => Promise<void>,
  ) {}
  describe(): string {
    return this.sentence;
  }
  performedBy(actor: Actor): Promise<void> {
    return this.verify(actor);
  }
}

const pageOf = (actor: Actor) => actor.abilityTo(BrowseTheWeb).page;

export const Ensure = {
  isShown: (target: Target, what: string): Check =>
    new Verification(`${what} is shown`, (actor) => expect(target(pageOf(actor)).first(), `${what} is shown`).toBeVisible()),

  /** Nothing matching is in the page at all (not merely hidden). */
  isAbsent: (target: Target, what: string): Check =>
    new Verification(`${what} is not there`, (actor) => expect(target(pageOf(actor)), `${what} is not there`).toHaveCount(0)),

  isNotShown: (target: Target, what: string): Check =>
    new Verification(`${what} is not shown`, (actor) => expect(target(pageOf(actor)).first(), `${what} is not shown`).toBeHidden()),

  hasCount: (target: Target, what: string, count: number): Check =>
    new Verification(`there are ${count} of ${what}`, (actor) => expect(target(pageOf(actor)), `the number of ${what}`).toHaveCount(count)),

  hasAttribute: (target: Target, what: string, name: string, value: string | RegExp): Check =>
    new Verification(`${what} has ${name} set as expected`, (actor) =>
      expect(target(pageOf(actor)).first(), `${name} of ${what}`).toHaveAttribute(name, value),
    ),

  /** The attribute is not on the element. */
  lacksAttribute: (target: Target, what: string, name: string): Check =>
    new Verification(`${what} has no ${name}`, (actor) => expect(target(pageOf(actor)).first(), `${name} of ${what}`).not.toHaveAttribute(name)),

  hasText: (target: Target, what: string, text: string | RegExp): Check =>
    new Verification(`${what} reads as expected`, (actor) => expect(target(pageOf(actor)).first(), `the words of ${what}`).toHaveText(text)),

  containsText: (target: Target, what: string, text: string | RegExp): Check =>
    new Verification(`${what} contains the expected words`, (actor) =>
      expect(target(pageOf(actor)).first(), `the words of ${what}`).toContainText(text),
    ),

  isChecked: (target: Target, what: string, checked = true): Check =>
    new Verification(`${what} is ${checked ? '' : 'not '}ticked`, (actor) =>
      expect(target(pageOf(actor)).first(), `${what} ticked`).toBeChecked({ checked }),
    ),

  isEnabled: (target: Target, what: string, enabled = true): Check =>
    new Verification(`${what} is ${enabled ? 'enabled' : 'disabled'}`, (actor) =>
      expect(target(pageOf(actor)).first(), `${what} enabled`).toBeEnabled({ enabled }),
    ),

  /**
   * A number a question returns, polled until it passes. For measurements that settle after a transition
   * (a size, a count of glides).
   */
  eventually: <T>(question: Question<T>, sentence: string, verify: (value: T) => void): Check =>
    new Verification(sentence, async (actor) => {
      await expect
        .poll(
          async () => {
            try {
              verify(await actor.asks(question));
              return true;
            } catch {
              return false;
            }
          },
          { message: sentence },
        )
        .toBe(true);
    }),
};
