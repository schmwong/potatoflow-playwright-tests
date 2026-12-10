/**
 * @fileoverview Hover: atomic interaction, rest the mouse on a target.
 * @module interactions/Hover
 * @category Interactions
 */
import type { Actor } from '../core/Actor';
import type { Interaction } from '../core/Interaction';
import type { Target } from '../core/Target';
import { BrowseTheWeb } from '../abilities/BrowseTheWeb';

export class Hover implements Interaction {
  private constructor(
    private readonly target: Target,
    private readonly what: string,
  ) {}

  static over(target: Target, what: string): Hover {
    return new Hover(target, what);
  }

  getStepName(): string {
    return `Rest the mouse on ${this.what}`;
  }

  async performAs(actor: Actor): Promise<void> {
    await this.target(actor.abilityTo(BrowseTheWeb).getPage()).hover();
  }
}
