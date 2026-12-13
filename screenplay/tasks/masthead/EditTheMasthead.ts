/**
 * @fileoverview EditTheMasthead: on a customer's page, press Edit masthead and wait for the form (contract 5.2i). Saving it makes a new version.
 * @module tasks/masthead/EditTheMasthead
 * @category Tasks
 */
import type { Actor } from '../../core/Actor';
import type { Task } from '../../core/Task';
import { Click } from '../../interactions/Click';
import { WaitFor } from '../../interactions/WaitFor';
import { CustomerMastheadLocators, MastheadFormLocators } from '../../ui/locators/masthead';

export class EditTheMasthead implements Task {
  static now(): EditTheMasthead {
    return new EditTheMasthead();
  }

  getStepName(): string {
    return 'Press Edit masthead';
  }

  async performAs(actor: Actor): Promise<void> {
    await actor.attemptsTo(Click.on(CustomerMastheadLocators.edit, 'Edit masthead'), WaitFor.shown(MastheadFormLocators.form, 'the masthead form'));
  }
}
