/**
 * @fileoverview ChangeTheModifier: change one line of an order's box: its name, or its figure as dollars or as a percent.
 * @module tasks/invoice-modifiers/ChangeTheModifier
 * @category Tasks
 *
 * Choosing "Amount ($)" or "Percent (%)" empties the figure, so the mode is chosen first and the figure typed after it.
 *
 * @example await actor.attemptsTo(ChangeTheModifier.in(EditModifierBox).percent(0, '7.5'));
 */
import type { Actor } from '../../core/Actor';
import type { Task } from '../../core/Task';
import { Fill } from '../../interactions/Fill';
import { SelectOption } from '../../interactions/SelectOption';
import { MODIFIER_WORDS } from '../../support/modifier-words';
import type { ModifierBox } from '../../ui/locators/invoice-modifiers';

type Change = { part: 'name'; text: string } | { part: 'amount'; text: string } | { part: 'percent'; text: string };

export class ChangeTheModifier implements Task {
  private constructor(
    private readonly box: ModifierBox,
    private readonly at: number,
    private readonly change: Change,
  ) {}

  static in(box: ModifierBox) {
    return {
      /** Give line `at` this name (an empty text clears it). */
      name: (at: number, text: string): ChangeTheModifier => new ChangeTheModifier(box, at, { part: 'name', text }),
      /** Make line `at` an amount of dollars and type it. */
      amount: (at: number, text: string): ChangeTheModifier => new ChangeTheModifier(box, at, { part: 'amount', text }),
      /** Make line `at` a percent and type it. */
      percent: (at: number, text: string): ChangeTheModifier => new ChangeTheModifier(box, at, { part: 'percent', text }),
    };
  }

  getStepName(): string {
    return `Change the ${this.change.part} of line ${this.at + 1}`;
  }

  async performAs(actor: Actor): Promise<void> {
    const { box, at, change } = this;
    if (change.part === 'name') {
      await actor.attemptsTo(Fill.field(box.name(at), `the name of line ${at + 1}`).with(change.text));
      return;
    }
    const words = change.part === 'percent' ? MODIFIER_WORDS.percentMode : MODIFIER_WORDS.amountMode;
    await actor.attemptsTo(SelectOption.in(box.mode(at), `how much line ${at + 1} is`).named(words), Fill.field(box.value(at), `the figure of line ${at + 1}`).with(change.text));
  }
}
