/**
 * @fileoverview WaitFor: atomic interaction, wait until a target is on the screen (or reads a number big enough).
 * @module interactions/WaitFor
 * @category Interactions
 *
 * A wait is not an assertion: a task uses it to let the app settle before its next step (a screen root before a
 * reload, the number on the set-up screen, the first sync of a big world). It fails only by timing out.
 *
 * @example await actor.attemptsTo(WaitFor.shown(LandingLocators.any, 'the first screen'));
 * @example await actor.attemptsTo(WaitFor.gone(StartupLocators.failed, '"could not open" to go'));
 */
import type { Actor } from '../core/Actor';
import type { Interaction } from '../core/Interaction';
import type { Target } from '../core/Target';
import { BrowseTheWeb } from '../abilities/BrowseTheWeb';

const DEFAULT_TIMEOUT_MS = 15_000;

export class WaitFor implements Interaction {
  private constructor(
    private readonly target: Target,
    private readonly what: string,
    private readonly timeout: number,
    private readonly atLeast: number | undefined,
    private readonly state: 'visible' | 'hidden' = 'visible',
  ) {}

  /** Wait until the first match of `target` is visible. */
  static shown(target: Target, what: string, timeout = DEFAULT_TIMEOUT_MS): WaitFor {
    return new WaitFor(target, what, timeout, undefined);
  }

  /** Wait until no match of `target` is visible (gone from the screen, or hidden). */
  static gone(target: Target, what: string, timeout = DEFAULT_TIMEOUT_MS): WaitFor {
    return new WaitFor(target, what, timeout, undefined, 'hidden');
  }

  /** Wait until the first match of `target` shows a whole number of at least `least` (separators such as `1,400` allowed). */
  static aNumberOfAtLeast(least: number, target: Target, what: string, timeout = DEFAULT_TIMEOUT_MS): WaitFor {
    return new WaitFor(target, what, timeout, least);
  }

  getStepName(): string {
    return this.atLeast === undefined ? `Wait for ${this.what}` : `Wait for ${this.what} to reach ${this.atLeast}`;
  }

  async performAs(actor: Actor): Promise<void> {
    const element = this.target(actor.abilityTo(BrowseTheWeb).getPage()).first();
    if (this.atLeast === undefined) {
      await element.waitFor({ state: this.state, timeout: this.timeout });
      return;
    }
    const until = Date.now() + this.timeout;
    let seen = Number.NaN;
    while (Date.now() < until) {
      const words = await element.innerText({ timeout: Math.max(1, until - Date.now()) }).catch(() => '');
      seen = Number(words.replace(/[^\d]/g, '') || Number.NaN);
      if (seen >= this.atLeast) return;
      await new Promise((resolve) => setTimeout(resolve, 1_000));
    }
    throw new Error(`${this.what} did not reach ${this.atLeast} within ${Math.round(this.timeout / 1000)} s (last read: ${Number.isNaN(seen) ? 'no number' : seen}).`);
  }
}
