/**
 * @fileoverview TurnWheel: atomic interaction, turn the mouse wheel where the mouse already is.
 * @module interactions/TurnWheel
 * @category Interactions
 */
import type { Actor } from '../core/Actor';
import type { Interaction } from '../core/Interaction';
import { BrowseTheWeb } from '../abilities/BrowseTheWeb';

export class TurnWheel implements Interaction {
  private constructor(private readonly deltaY: number) {}

  static by(deltaY: number): TurnWheel {
    return new TurnWheel(deltaY);
  }

  getStepName(): string {
    return 'Turn the mouse wheel';
  }

  async performAs(actor: Actor): Promise<void> {
    await actor.abilityTo(BrowseTheWeb).getPage().mouse.wheel(0, this.deltaY);
  }
}
