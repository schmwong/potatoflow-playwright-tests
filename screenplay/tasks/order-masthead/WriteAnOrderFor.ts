/**
 * @fileoverview Start a new order on a wide window for a customer that already exists, and fill it in, without pressing Submit.
 * @module tasks/order-masthead/WriteAnOrderFor
 */
import type { Actor } from '../../core/Actor';
import type { Task } from '../../core/Task';
import type { Customer } from '../../support/data/customers';
import { FillTheOrderBody } from '../orders/FillTheOrderBody';
import { StartAnOrderForTheCustomer } from './StartAnOrderForTheCustomer';

export class WriteAnOrderFor implements Task {
  private constructor(private readonly customer: Customer) {}

  static the(customer: Customer): WriteAnOrderFor {
    return new WriteAnOrderFor(customer);
  }

  getStepName(): string {
    return 'Write a new order for the customer, ready to submit';
  }

  async performAs(actor: Actor): Promise<void> {
    await actor.attemptsTo(StartAnOrderForTheCustomer.named(this.customer.name), FillTheOrderBody.for({ customer: this.customer, item: 'E2E item 1', existingCustomer: true }));
  }
}
