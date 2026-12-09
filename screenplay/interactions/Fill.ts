/**
 * @fileoverview Interaction: put text in one box.
 * @module interactions/Fill
 */
import type { Actor } from '../core/Actor';
import type { Task, Target } from '../core/types';
import { BrowseTheWeb } from '../abilities/BrowseTheWeb';

export class Fill implements Task {
  private constructor(
    private readonly target: Target,
    private readonly what: string,
    private readonly text: string,
  ) {}

  /** `Fill.in(OrderSheet.billedName, 'the billed name').with('Some Shop')` */
  static in(target: Target, what: string) {
    return { with: (text: string): Fill => new Fill(target, what, text) };
  }

  describe(): string {
    // The text is data, not a report title: it may be a customer name.
    return `types in ${this.what}`;
  }

  async performAs(actor: Actor): Promise<void> {
    await this.target(actor.abilityTo(BrowseTheWeb).page).fill(this.text);
  }
}
