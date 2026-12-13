/**
 * @fileoverview Pick a masthead by hand in the choice under Billed To: a masthead's name, or "Our letterhead".
 * @module tasks/order-masthead/ChooseTheOrdersMasthead
 */
import type { Actor } from '../../core/Actor';
import type { Task } from '../../core/Task';
import { SelectOption } from '../../interactions/SelectOption';
import { OrderMastheadLocators as O } from '../../ui/locators/order-masthead';

export class ChooseTheOrdersMasthead implements Task {
  private constructor(private readonly words: string) {}

  /** A masthead, by the name staff see. */
  static named(label: string): ChooseTheOrdersMasthead {
    return new ChooseTheOrdersMasthead(label);
  }

  static ourLetterhead(): ChooseTheOrdersMasthead {
    return new ChooseTheOrdersMasthead('Our letterhead');
  }

  getStepName(): string {
    return `Pick "${this.words}" in the Masthead choice`;
  }

  async performAs(actor: Actor): Promise<void> {
    await actor.attemptsTo(SelectOption.in(O.select, 'the Masthead choice').named(this.words));
  }
}
