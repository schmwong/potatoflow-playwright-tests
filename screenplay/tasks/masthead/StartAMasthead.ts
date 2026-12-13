/**
 * @fileoverview StartAMasthead: on a customer's page, press Make a new masthead and wait for the form (contract 5.2i).
 * @module tasks/masthead/StartAMasthead
 * @category Tasks
 */
import type { Actor } from '../../core/Actor';
import type { Task } from '../../core/Task';
import { Click } from '../../interactions/Click';
import { WaitFor } from '../../interactions/WaitFor';
import { CustomerMastheadLocators, MastheadFormLocators } from '../../ui/locators/masthead';

export class StartAMasthead implements Task {
  static now(): StartAMasthead {
    return new StartAMasthead();
  }

  getStepName(): string {
    return 'Press Make a new masthead';
  }

  async performAs(actor: Actor): Promise<void> {
    await actor.attemptsTo(Click.on(CustomerMastheadLocators.create, 'Make a new masthead'), WaitFor.shown(MastheadFormLocators.form, 'the masthead form'));
  }
}
