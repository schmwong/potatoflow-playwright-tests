/**
 * @fileoverview FillOrderSheet: task, fill the new order sheet: who is billed (a new customer is added with Add New
 * Customer, an existing one is typed in full), the delivery address "same as billed", and the first line.
 * @module tasks/orders/FillOrderSheet
 * @category Tasks
 */
import type { Actor } from '../../core/Actor';
import type { Task } from '../../core/Task';
import type { NewOrder } from '../../support/data/customers';
import { AddANewCustomer } from '../customers/AddANewCustomer';
import { FillTheOrderBody } from './FillTheOrderBody';
import { TypeTheBilledTo } from './TypeTheBilledTo';

export class FillOrderSheet implements Task {
  private constructor(private readonly order: NewOrder) {}

  static with(order: NewOrder): FillOrderSheet {
    return new FillOrderSheet(order);
  }

  getStepName(): string {
    return 'Fill the new order sheet';
  }

  async performAs(actor: Actor): Promise<void> {
    const { customer, existingCustomer = false } = this.order;
    // Pick-first Billed To (contract 5.2f): a new customer is added on purpose; an existing one typed in full counts as picked.
    await actor.attemptsTo(
      existingCustomer ? TypeTheBilledTo.of(customer) : AddANewCustomer.named({ name: customer.name, phone: customer.phone }),
      FillTheOrderBody.for(this.order),
    );
  }
}
