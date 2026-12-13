/**
 * @fileoverview PressSaveInTheMastheadForm: press Save and nothing more: for a test of what Save refuses, where the form stays.
 * @module tasks/masthead/PressSaveInTheMastheadForm
 * @category Tasks
 */
import type { Actor } from '../../core/Actor';
import type { Task } from '../../core/Task';
import { Click } from '../../interactions/Click';
import { MastheadFormLocators } from '../../ui/locators/masthead';

export class PressSaveInTheMastheadForm implements Task {
  static now(): PressSaveInTheMastheadForm {
    return new PressSaveInTheMastheadForm();
  }

  getStepName(): string {
    return 'Press Save in the masthead form';
  }

  async performAs(actor: Actor): Promise<void> {
    await actor.attemptsTo(Click.on(MastheadFormLocators.save, 'Save'));
  }
}
