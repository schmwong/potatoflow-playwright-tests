/**
 * @fileoverview OpenAnOrder: open a delivery order of a customer by pressing its headline (a desktop card has
 * no Open button).
 * @module tasks/orders/OpenAnOrder
 * @category Tasks
 */
import type { Actor } from '../../core/Actor';
import type { Task } from '../../core/Task';
import { Click } from '../../interactions/Click';
import type { Customer } from '../../support/data/customers';
import { billedHeadlineOf, nthOf, orderCardsBilledTo } from '../../ui/locators/orders';

export class OpenAnOrder implements Task {
  private constructor(private readonly customer: Customer) {}

  static of(customer: Customer): OpenAnOrder {
    return new OpenAnOrder(customer);
  }

  getStepName(): string {
    return 'Open a delivery order of the customer';
  }

  async performAs(actor: Actor): Promise<void> {
    await actor.attemptsTo(Click.on(billedHeadlineOf(nthOf(orderCardsBilledTo(this.customer.name), 0)), 'the order card'));
  }
}
