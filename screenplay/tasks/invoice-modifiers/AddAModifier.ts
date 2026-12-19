/**
 * @fileoverview AddAModifier: press "+ Add a discount" or "+ Add a surcharge" in an order's box, and type the new line.
 * @module tasks/invoice-modifiers/AddAModifier
 * @category Tasks
 *
 * The line is given the place it will take (`at`, from 0; discounts come first, each kept in the order it was added), so a test
 * says which line it is typing into. What is not given is left as the box made it: the name "Discount" or "Surcharge" and an
 * empty figure. A percent is typed as the person would type it ("10", "7.5", "10%").
 *
 * @example await actor.attemptsTo(AddAModifier.discount(DraftModifierBox, { at: 0, name: 'Loyal customer', percent: '10' }));
 */
import type { Actor } from '../../core/Actor';
import type { Task } from '../../core/Task';
import { Click } from '../../interactions/Click';
import { Fill } from '../../interactions/Fill';
import { SelectOption } from '../../interactions/SelectOption';
import { MODIFIER_WORDS } from '../../support/modifier-words';
import type { ModifierBox } from '../../ui/locators/invoice-modifiers';

export interface NewModifierLine {
  /** Where the line will be in the box, counting from 0. */
  at: number;
  name?: string;
  /** Dollars, as typed: "5", "5.50", "$5.50". */
  amount?: string;
  /** A percent, as typed: "10", "7.5", "10%". */
  percent?: string;
}

export class AddAModifier implements Task {
  private constructor(
    private readonly box: ModifierBox,
    private readonly kind: 'discount' | 'surcharge',
    private readonly line: NewModifierLine,
  ) {}

  static discount(box: ModifierBox, line: NewModifierLine): AddAModifier {
    return new AddAModifier(box, 'discount', line);
  }

  static surcharge(box: ModifierBox, line: NewModifierLine): AddAModifier {
    return new AddAModifier(box, 'surcharge', line);
  }

  getStepName(): string {
    return `Add a ${this.kind}`;
  }

  async performAs(actor: Actor): Promise<void> {
    const { box, line } = this;
    await actor.attemptsTo(Click.on(this.kind === 'discount' ? box.addDiscount : box.addSurcharge, `+ Add a ${this.kind}`));
    if (line.name !== undefined) await actor.attemptsTo(Fill.field(box.name(line.at), `the name of line ${line.at + 1}`).with(line.name));
    if (line.percent !== undefined) {
      await actor.attemptsTo(
        SelectOption.in(box.mode(line.at), `how much line ${line.at + 1} is`).named(MODIFIER_WORDS.percentMode),
        Fill.field(box.value(line.at), `the percent of line ${line.at + 1}`).with(line.percent),
      );
    } else if (line.amount !== undefined) {
      await actor.attemptsTo(Fill.field(box.value(line.at), `the amount of line ${line.at + 1}`).with(line.amount));
    }
  }
}
