/**
 * @fileoverview Click: atomic interaction, press one target.
 * @module interactions/Click
 * @category Interactions
 *
 * Locator exception: generic, parameterised by a `Target` (a factory from `ui/locators/`), no domain knowledge.
 *
 * @example await actor.attemptsTo(Click.on(OrdersLocators.newOrder, 'New order'));
 */
import type { Actor } from '../core/Actor';
import type { Interaction } from '../core/Interaction';
import type { Target } from '../core/Target';
import { BrowseTheWeb } from '../abilities/BrowseTheWeb';

export class Click implements Interaction {
  private constructor(
    private readonly target: Target,
    private readonly what: string,
  ) {}

  static on(target: Target, what: string): Click {
    return new Click(target, what);
  }

  getStepName(): string {
    return `Click ${this.what}`;
  }

  async performAs(actor: Actor): Promise<void> {
    await this.target(actor.abilityTo(BrowseTheWeb).getPage()).click();
  }
}
