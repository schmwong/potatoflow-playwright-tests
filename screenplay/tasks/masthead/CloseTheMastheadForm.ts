/**
 * @fileoverview CloseTheMastheadForm: press Close in the masthead form and wait for it to go. Nothing is saved.
 * @module tasks/masthead/CloseTheMastheadForm
 * @category Tasks
 */
import type { Actor } from '../../core/Actor';
import type { Task } from '../../core/Task';
import { Click } from '../../interactions/Click';
import { WaitFor } from '../../interactions/WaitFor';
import { MastheadFormLocators } from '../../ui/locators/masthead';

export class CloseTheMastheadForm implements Task {
  static now(): CloseTheMastheadForm {
    return new CloseTheMastheadForm();
  }

  getStepName(): string {
    return 'Close the masthead form';
  }

  async performAs(actor: Actor): Promise<void> {
    await actor.attemptsTo(Click.on(MastheadFormLocators.close, 'Close'), WaitFor.gone(MastheadFormLocators.form, 'the masthead form'));
  }
}
