/**
 * @fileoverview DetachTheMasthead: on a customer's page, press Detach masthead (no confirmation box) and wait for the page to say there is none.
 * @module tasks/masthead/DetachTheMasthead
 * @category Tasks
 */
import type { Actor } from '../../core/Actor';
import type { Task } from '../../core/Task';
import { Click } from '../../interactions/Click';
import { WaitFor } from '../../interactions/WaitFor';
import { CustomerMastheadLocators } from '../../ui/locators/masthead';

export class DetachTheMasthead implements Task {
  static now(): DetachTheMasthead {
    return new DetachTheMasthead();
  }

  getStepName(): string {
    return 'Press Detach masthead';
  }

  async performAs(actor: Actor): Promise<void> {
    await actor.attemptsTo(Click.on(CustomerMastheadLocators.detach, 'Detach masthead'), WaitFor.shown(CustomerMastheadLocators.none, 'the sentence that there is no masthead'));
  }
}
