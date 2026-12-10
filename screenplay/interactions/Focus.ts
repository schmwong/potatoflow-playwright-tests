/**
 * @fileoverview Focus: atomic interaction, move keyboard focus to a target without pressing it.
 * @module interactions/Focus
 * @category Interactions
 */
import type { Actor } from '../core/Actor';
import type { Interaction } from '../core/Interaction';
import type { Target } from '../core/Target';
import { BrowseTheWeb } from '../abilities/BrowseTheWeb';

export class Focus implements Interaction {
  private constructor(
    private readonly target: Target,
    private readonly what: string,
  ) {}

  static on(target: Target, what: string): Focus {
    return new Focus(target, what);
  }

  getStepName(): string {
    return `Move focus to ${this.what}`;
  }

  async performAs(actor: Actor): Promise<void> {
    await this.target(actor.abilityTo(BrowseTheWeb).getPage()).focus();
  }
}
