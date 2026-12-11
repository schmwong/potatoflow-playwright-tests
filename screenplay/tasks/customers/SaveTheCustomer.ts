/**
 * @fileoverview SaveTheCustomer: press Save on the customer form. The test's Then says what came of it (a flash, or a
 * refusal in `customer-problem`).
 * @module tasks/customers/SaveTheCustomer
 * @category Tasks
 */
import type { Actor } from '../../core/Actor';
import type { Task } from '../../core/Task';
import { Click } from '../../interactions/Click';
import { CustomerFormLocators, type FormPlace } from '../../ui/locators/customers';

export class SaveTheCustomer implements Task {
  private constructor(private readonly place: FormPlace) {}

  static in(place: FormPlace): SaveTheCustomer {
    return new SaveTheCustomer(place);
  }

  getStepName(): string {
    return 'Save the customer';
  }

  async performAs(actor: Actor): Promise<void> {
    await actor.attemptsTo(Click.on(CustomerFormLocators.save(this.place), 'Save'));
  }
}
