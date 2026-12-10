/**
 * @fileoverview Pause: atomic interaction, let time pass on purpose.
 * @module interactions/Pause
 * @category Interactions
 *
 * Only for waits the product itself asks for, such as backing off after the set-up screen says "Too many tries"
 * (the server allows about six enrolments a minute). Never to wait for the screen: use `WaitFor` for that.
 *
 * @example await actor.attemptsTo(Pause.for(10_000, 'the pairing limit to ease'));
 */
import type { Actor } from '../core/Actor';
import type { Interaction } from '../core/Interaction';
import { BrowseTheWeb } from '../abilities/BrowseTheWeb';

export class Pause implements Interaction {
  private constructor(
    private readonly milliseconds: number,
    private readonly why: string,
  ) {}

  static for(milliseconds: number, why: string): Pause {
    return new Pause(milliseconds, why);
  }

  getStepName(): string {
    return `Pause ${Math.round(this.milliseconds / 1000)} s for ${this.why}`;
  }

  async performAs(actor: Actor): Promise<void> {
    await actor.abilityTo(BrowseTheWeb).getPage().waitForTimeout(this.milliseconds);
  }
}
