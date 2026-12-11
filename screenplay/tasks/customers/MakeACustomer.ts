/**
 * @fileoverview MakeACustomer: make one delivery order billed to a customer of the test's own, which makes the customer
 * (a customer is added when an order is made, contract 5.2e), and end on the first screen.
 * @module tasks/customers/MakeACustomer
 * @category Tasks
 *
 * The seed customers are left as they are: tests that change a customer change one they made.
 */
import type { Actor } from '../../core/Actor';
import type { Task } from '../../core/Task';
import type { Customer } from '../../support/data/customers';
import { OpenTheApp } from '../navigation/OpenTheApp';
import { OpenTheOrdersList } from '../navigation/OpenTheOrdersList';
import { SubmitANewOrder } from '../orders/SubmitANewOrder';

export class MakeACustomer implements Task {
  private constructor(private readonly customer: Customer) {}

  static named(customer: Customer): MakeACustomer {
    return new MakeACustomer(customer);
  }

  getStepName(): string {
    return 'Make a customer by making an order for them';
  }

  async performAs(actor: Actor): Promise<void> {
    await actor.attemptsTo(
      OpenTheApp.now(),
      OpenTheOrdersList.now(),
      SubmitANewOrder.for({ customer: this.customer, item: 'E2E item 1' }),
      OpenTheApp.now(),
    );
  }
}
