/**
 * @fileoverview Interaction: move keyboard focus to a target without pressing it.
 * @module interactions/Focus
 */
import type { Actor } from '../core/Actor';
import type { Task, Target } from '../core/types';
import { BrowseTheWeb } from '../abilities/BrowseTheWeb';

export class Focus implements Task {
  private constructor(
    private readonly target: Target,
    private readonly what: string,
  ) {}

  static on(target: Target, what: string): Focus {
    return new Focus(target, what);
  }

  describe(): string {
    return `moves focus to ${this.what}`;
  }

  async performAs(actor: Actor): Promise<void> {
    await this.target(actor.abilityTo(BrowseTheWeb).page).focus();
  }
}
