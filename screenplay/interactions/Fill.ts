/**
 * @fileoverview Fill: atomic interaction, type into one field.
 * @module interactions/Fill
 * @category Interactions
 *
 * Locator exception: generic, parameterised by a `Target`. The text typed is not put in the step title.
 *
 * @example await actor.attemptsTo(Fill.field(OrderSheetLocators.billedName, 'the billed name').with('Acme'));
 */
import type { Actor } from '../core/Actor';
import type { Interaction } from '../core/Interaction';
import type { Target } from '../core/Target';
import { BrowseTheWeb } from '../abilities/BrowseTheWeb';

export class Fill implements Interaction {
  private constructor(
    private readonly target: Target,
    private readonly what: string,
    private readonly text: string,
  ) {}

  static field(target: Target, what: string) {
    return { with: (text: string): Fill => new Fill(target, what, text) };
  }

  getStepName(): string {
    return `Fill ${this.what}`;
  }

  async performAs(actor: Actor): Promise<void> {
    await this.target(actor.abilityTo(BrowseTheWeb).getPage()).fill(this.text);
  }
}
