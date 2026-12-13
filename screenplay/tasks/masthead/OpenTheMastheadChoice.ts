/**
 * @fileoverview OpenTheMastheadChoice: on a customer's page, press Attach a masthead (or Choose a different masthead, when one is attached) and wait for the choice.
 * @module tasks/masthead/OpenTheMastheadChoice
 * @category Tasks
 */
import type { Actor } from '../../core/Actor';
import type { Task } from '../../core/Task';
import { Click } from '../../interactions/Click';
import { WaitFor } from '../../interactions/WaitFor';
import { CustomerMastheadLocators, MastheadChooseLocators } from '../../ui/locators/masthead';

export class OpenTheMastheadChoice implements Task {
  static now(): OpenTheMastheadChoice {
    return new OpenTheMastheadChoice();
  }

  getStepName(): string {
    return 'Open the choice of a masthead';
  }

  async performAs(actor: Actor): Promise<void> {
    await actor.attemptsTo(
      Click.on(CustomerMastheadLocators.openTheChoice, 'Attach a masthead or Choose a different masthead'),
      WaitFor.shown(MastheadChooseLocators.group, 'the choice of a masthead'),
    );
  }
}
