/**
 * @fileoverview TypeTheBilledTo: on an order sheet, type a customer's name and phone into Billed To.
 * @module tasks/orders/TypeTheBilledTo
 * @category Tasks
 */
import type { Actor } from '../../core/Actor';
import type { Task } from '../../core/Task';
import { Fill } from '../../interactions/Fill';
import type { Customer } from '../../support/data/customers';
import { OrderSheetLocators } from '../../ui/locators/order-sheet';

export class TypeTheBilledTo implements Task {
  private constructor(private readonly customer: Customer) {}

  static of(customer: Customer): TypeTheBilledTo {
    return new TypeTheBilledTo(customer);
  }

  getStepName(): string {
    return 'Type the customer into Billed To';
  }

  async performAs(actor: Actor): Promise<void> {
    await actor.attemptsTo(
      Fill.field(OrderSheetLocators.billedName, 'the billed name').with(this.customer.name),
      Fill.field(OrderSheetLocators.billedPhone, 'the billed phone').with(this.customer.phone),
    );
  }
}
