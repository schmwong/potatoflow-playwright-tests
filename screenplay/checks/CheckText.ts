/**
 * @fileoverview CheckText: atomic checks on the words of an element, written so a failure counts or compares
 * and does not quote the page.
 * @module checks/CheckText
 * @category Checks
 */
import { expect, type Locator } from '@playwright/test';
import { BrowseTheWeb } from '../abilities/BrowseTheWeb';
import type { Actor } from '../core/Actor';
import type { Check } from '../core/Check';
import type { Target } from '../core/Target';

type Assertion = (locator: Locator, actor: Actor, message: string) => Promise<void>;

export class CheckText implements Check {
  private constructor(
    private readonly target: Target,
    private readonly what: string,
    private readonly sentence: string,
    private readonly assertion: Assertion,
  ) {}

  static of(target: Target, what: string) {
    const make = (sentence: string, assertion: Assertion): CheckText => new CheckText(target, what, sentence, assertion);
    return {
      /** The words of the first match fit the pattern. */
      matches: (pattern: RegExp): CheckText =>
        make('has the words expected', async (locator, _actor, message) => {
          await expect.poll(async () => pattern.test((await locator.first().innerText()).trim()), { message }).toBe(true);
        }),
      /** At least one match, and the words of every match are exactly this. */
      everyIs: (words: string): CheckText =>
        make('has exactly the words expected on every match', async (locator, _actor, message) => {
          await expect.poll(async () => {
            const all = (await locator.allInnerTexts()).map((text) => text.trim());
            return all.length > 0 && all.every((text) => text === words);
          }, { message }).toBe(true);
        }),
      /**
       * Every match is read in page order: each of these names is found in the words of one match, and they come in this order
       * (other matches may lie between them). A failure says which place was out, never what the page said.
       */
      inThisOrder: (names: string[]): CheckText =>
        make('lists the names in this order', async (locator, _actor, message) => {
          await expect.poll(async () => {
            const all = (await locator.allInnerTexts()).map((text) => text.trim());
            const places = names.map((name) => all.findIndex((text) => text.includes(name)));
            return places.every((place, n) => place >= 0 && (n === 0 || place > (places[n - 1] ?? -1)));
          }, { message }).toBe(true);
        }),
      /**
       * Every match is read in page order, and the list is exactly these words: as many matches, each match's words (spaces at
       * the ends removed) the same as the word at its place, or fitting the pattern given at its place. A failure says that the
       * list differs, never what the page said.
       */
      areExactly: (words: (string | RegExp)[]): CheckText =>
        make('lists exactly the words expected, in this order', async (locator, _actor, message) => {
          await expect.poll(async () => {
            const all = (await locator.allInnerTexts()).map((text) => text.trim());
            return all.length === words.length && all.every((text, n) => (words[n] instanceof RegExp ? (words[n] as RegExp).test(text) : text === words[n]));
          }, { message }).toBe(true);
        }),
      /** The list holds exactly these words and no others, in any order (each match's words, spaces at the ends removed). */
      areTheseInAnyOrder: (words: string[]): CheckText =>
        make('lists exactly the words expected, in any order', async (locator, _actor, message) => {
          await expect.poll(async () => {
            const all = (await locator.allInnerTexts()).map((text) => text.trim()).sort();
            const wanted = [...words].sort();
            return all.length === wanted.length && all.every((text, n) => text === wanted[n]);
          }, { message }).toBe(true);
        }),
      /** The words of the first match are exactly what the actor noted under the key. */
      isTheNoted: (key: string): CheckText =>
        make('is as noted', async (locator, actor, message) => {
          const noted = actor.mustRecall<string>(key);
          await expect.poll(async () => (await locator.first().innerText()).trim(), { message }).toBe(noted);
        }),
      /** The words of the first match contain what the actor noted under the key. */
      containsTheNoted: (key: string): CheckText =>
        make('carries the noted words', async (locator, actor, message) => {
          const noted = actor.mustRecall<string>(key);
          await expect.poll(async () => (await locator.first().innerText()).includes(noted), { message }).toBe(true);
        }),
      /** The words of the badge (a target inside) appear once in the words of the first match, not twice. */
      showsOnce: (badge: Target): CheckText =>
        make('shows its status words once', async (locator, actor, message) => {
          const badgeLocator = badge(actor.abilityTo(BrowseTheWeb).getPage());
          await expect(badgeLocator, `${message} (one badge)`).toHaveCount(1);
          const badgeWords = (await badgeLocator.innerText()).trim();
          const whole = await locator.first().innerText();
          // A count only: the words themselves stay out of the failure message.
          expect(whole.split(badgeWords).length - 1, message).toBe(1);
        }),
      /**
       * No match's words fit the pattern. There may be no match at all: since 2026-12-10 (d) a desktop invoice card
       * carries a note only when it has something to add ("Edit in progress", "Changes to …"), so none is a pass.
       */
      noMatchFits: (pattern: RegExp): CheckText =>
        make('has no words that repeat its badge', async (locator, _actor, message) => {
          const all = (await locator.allInnerTexts()).map((text) => text.trim());
          expect(all.filter((text) => pattern.test(text)).length, message).toBe(0);
        }),
    };
  }

  getStepName(): string {
    return `Check that ${this.what} ${this.sentence}`;
  }

  async performedBy(actor: Actor): Promise<void> {
    await this.assertion(this.target(actor.abilityTo(BrowseTheWeb).getPage()), actor, `Expected ${this.what} ${this.sentence}`);
  }
}
