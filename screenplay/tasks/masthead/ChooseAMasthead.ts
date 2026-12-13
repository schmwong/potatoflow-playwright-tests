/**
 * @fileoverview ChooseAMasthead: open the choice on a customer's page and press the masthead with this name, which attaches it at once (it works with no internet, and there is no confirmation box).
 * @module tasks/masthead/ChooseAMasthead
 * @category Tasks
 */
import type { Actor } from '../../core/Actor';
import type { Task } from '../../core/Task';
import { Click } from '../../interactions/Click';
import { WaitFor } from '../../interactions/WaitFor';
import { CustomerMastheadLocators, MastheadChooseLocators, mastheadOptionNamed } from '../../ui/locators/masthead';
import { OpenTheMastheadChoice } from './OpenTheMastheadChoice';

export class ChooseAMasthead implements Task {
  private constructor(private readonly label: string) {}

  /** Attach this masthead to a customer that has none, or switch a customer to it: the same two presses. */
  static named(label: string): ChooseAMasthead {
    return new ChooseAMasthead(label);
  }

  getStepName(): string {
    return 'Choose a masthead from the list';
  }

  async performAs(actor: Actor): Promise<void> {
    await actor.attemptsTo(
      OpenTheMastheadChoice.now(),
      Click.on(mastheadOptionNamed(this.label), 'the masthead in the choice'),
      WaitFor.gone(MastheadChooseLocators.group, 'the choice of a masthead'),
      WaitFor.shown(CustomerMastheadLocators.message, 'the sentence of what was done'),
    );
  }
}
