/**
 * @fileoverview Interaction: rest the mouse on a target.
 * @module interactions/Hover
 */
import type { Actor } from '../core/Actor';
import type { Task, Target } from '../core/types';
import { BrowseTheWeb } from '../abilities/BrowseTheWeb';

export class Hover implements Task {
  private constructor(
    private readonly target: Target,
    private readonly what: string,
  ) {}

  static over(target: Target, what: string): Hover {
    return new Hover(target, what);
  }

  describe(): string {
    return `rests the mouse on ${this.what}`;
  }

  async performAs(actor: Actor): Promise<void> {
    await this.target(actor.abilityTo(BrowseTheWeb).page).hover();
  }
}
