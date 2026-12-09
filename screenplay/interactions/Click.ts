/**
 * @fileoverview Interaction: one click on a target.
 * @module interactions/Click
 */
import type { Actor } from '../core/Actor';
import type { Task, Target } from '../core/types';
import { BrowseTheWeb } from '../abilities/BrowseTheWeb';

export class Click implements Task {
  private constructor(
    private readonly target: Target,
    private readonly what: string,
  ) {}

  /** @param what a few words for the report: "the Clear selection button". Never a value read from the page. */
  static on(target: Target, what: string): Click {
    return new Click(target, what);
  }

  describe(): string {
    return `clicks ${this.what}`;
  }

  async performAs(actor: Actor): Promise<void> {
    await this.target(actor.abilityTo(BrowseTheWeb).page).click();
  }
}
