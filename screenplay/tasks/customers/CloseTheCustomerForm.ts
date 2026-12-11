/**
 * @fileoverview CloseTheCustomerForm: leave the customer form without saving, with its Close button or with the
 * Escape key (contract 5.2e: there is no Cancel).
 * @module tasks/customers/CloseTheCustomerForm
 * @category Tasks
 */
import type { Actor } from '../../core/Actor';
import type { Task } from '../../core/Task';
import { Click } from '../../interactions/Click';
import { Press } from '../../interactions/Press';
import { CustomerFormLocators, type FormPlace } from '../../ui/locators/customers';

export class CloseTheCustomerForm implements Task {
  private constructor(
    private readonly place: FormPlace,
    private readonly withEscape: boolean,
  ) {}

  /** Press Close. */
  static in(place: FormPlace): CloseTheCustomerForm {
    return new CloseTheCustomerForm(place, false);
  }

  /** Press Escape instead. */
  static withEscapeIn(place: FormPlace): CloseTheCustomerForm {
    return new CloseTheCustomerForm(place, true);
  }

  getStepName(): string {
    return this.withEscape ? 'Close the customer form with Escape' : 'Close the customer form';
  }

  async performAs(actor: Actor): Promise<void> {
    await actor.attemptsTo(this.withEscape ? Press.key('Escape') : Click.on(CustomerFormLocators.close(this.place), 'Close'));
  }
}
