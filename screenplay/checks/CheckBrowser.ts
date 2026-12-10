/**
 * @fileoverview CheckBrowser: atomic checks on what the browser itself reported: errors logged, animations
 * started, wheels cancelled, values kept in local storage. Only counts and flags leave here; the text of a
 * console message could carry app detail, and this repository is public.
 * @module checks/CheckBrowser
 * @category Checks
 */
import { expect } from '@playwright/test';
import { BrowseTheWeb } from '../abilities/BrowseTheWeb';
import type { Actor } from '../core/Actor';
import type { Check } from '../core/Check';
import { MEMORY } from '../support/memory';

type Assertion = (actor: Actor) => Promise<void>;

const browseOf = (actor: Actor): BrowseTheWeb => actor.abilityTo(BrowseTheWeb);

export class CheckBrowser implements Check {
  private constructor(
    private readonly sentence: string,
    private readonly assertion: Assertion,
  ) {}

  /** Nothing was logged as a console error, and no page error was thrown. */
  static loggedNoErrors(): CheckBrowser {
    return new CheckBrowser('logged no error', async (actor) => {
      expect(browseOf(actor).consoleErrors, 'console errors logged').toBe(0);
      expect(browseOf(actor).pageErrors, 'uncaught page errors').toBe(0);
    });
  }

  /** More animations have started than the actor noted (a card glided). Waits for it. */
  static glidedSinceNoted(): CheckBrowser {
    return new CheckBrowser('had cards glide since the note', async (actor) => {
      const noted = actor.mustRecall<number>(MEMORY.glidesSoFar);
      await expect.poll(async () => (await browseOf(actor).readInstrument()).glides, { message: 'animations started since the note' }).toBeGreaterThan(noted);
    });
  }

  /** No animation has started since the actor noted the count. */
  static notGlidedSinceNoted(): CheckBrowser {
    return new CheckBrowser('had no card glide since the note', async (actor) => {
      expect((await browseOf(actor).readInstrument()).glides, 'animations started since the note').toBe(actor.mustRecall<number>(MEMORY.glidesSoFar));
    });
  }

  /** The wheel with Control held reached the window and the page did not cancel it. Waits for it. */
  static sawControlWheelUncancelled(): CheckBrowser {
    return new CheckBrowser('saw the Control-wheel left uncancelled', async (actor) => {
      await expect
        .poll(
          async () => {
            const withControl = (await browseOf(actor).readInstrument()).wheels.filter((wheel) => wheel.ctrl);
            return { seen: withControl.length > 0, cancelled: withControl.some((wheel) => wheel.prevented) };
          },
          { message: 'wheel events with Control held' },
        )
        .toEqual({ seen: true, cancelled: false });
    });
  }

  /** The app keeps JSON under this local-storage key, and its field has this value. Waits for it. */
  static keepsInLocalStorage(key: string, field: string, value: string): CheckBrowser {
    return new CheckBrowser(`kept ${field} in local storage`, async (actor) => {
      await expect
        .poll(
          async () => {
            const stored = await browseOf(actor).getPage().evaluate((k) => window.localStorage.getItem(k), key);
            try {
              return (JSON.parse(stored ?? '{}') as Record<string, unknown>)[field];
            } catch {
              return undefined;
            }
          },
          { message: `${field} kept in local storage` },
        )
        .toBe(value);
    });
  }

  /** The browser's address path is this one (the app is one page; moving between screens keeps it). */
  static isAtPath(path: string): CheckBrowser {
    return new CheckBrowser(`is at the address path ${path}`, async (actor) => {
      expect(new URL(browseOf(actor).getPage().url()).pathname, 'the address path').toBe(path);
    });
  }

  getStepName(): string {
    return `Check that the browser ${this.sentence}`;
  }

  async performedBy(actor: Actor): Promise<void> {
    await this.assertion(actor);
  }
}
