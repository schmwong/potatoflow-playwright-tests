/**
 * @fileoverview SaveTheMasthead: press Save in the masthead form and wait until the form has closed and the customer's page says what happened.
 * @module tasks/masthead/SaveTheMasthead
 * @category Tasks
 */
import type { Actor } from '../../core/Actor';
import type { Task } from '../../core/Task';
import { Click } from '../../interactions/Click';
import { WaitFor } from '../../interactions/WaitFor';
import { CustomerMastheadLocators, MastheadFormLocators } from '../../ui/locators/masthead';

export class SaveTheMasthead implements Task {
  static now(): SaveTheMasthead {
    return new SaveTheMasthead();
  }

  getStepName(): string {
    return 'Save the masthead';
  }

  async performAs(actor: Actor): Promise<void> {
    await actor.attemptsTo(
      Click.on(MastheadFormLocators.save, 'Save'),
      WaitFor.gone(MastheadFormLocators.form, 'the masthead form'),
      WaitFor.shown(CustomerMastheadLocators.message, 'the sentence of what was done'),
    );
  }
}
