/**
 * @fileoverview Write and submit an order for a customer that already exists, on a wide window, and stay on the saved order.
 * @module tasks/order-masthead/SubmitAnOrderFor
 *
 * Optionally with names typed under Ordered By. It leaves the sheet showing the saved order (view mode), and the actor remembers its number (`MEMORY.lastOrderNumber`).
 */
import type { Actor } from '../../core/Actor';
import type { Task } from '../../core/Task';
import type { Customer } from '../../support/data/customers';
import { TextOf } from '../../questions/common/TextOf';
import { MEMORY } from '../../support/memory';
import { OrderSheetLocators } from '../../ui/locators/order-sheet';
import { FillTheOrderBody } from '../orders/FillTheOrderBody';
import { SubmitTheOrder } from '../orders/SubmitTheOrder';
import { StartAnOrderForTheCustomer } from './StartAnOrderForTheCustomer';
import { TypeTheOrderedBy } from './TypeTheOrderedBy';

export class SubmitAnOrderFor implements Task {
  private constructor(
    private readonly customer: Customer,
    private readonly orderedBy?: string,
  ) {}

  static the(customer: Customer, options?: { orderedBy?: string }): SubmitAnOrderFor {
    return new SubmitAnOrderFor(customer, options?.orderedBy);
  }

  getStepName(): string {
    return 'Write and submit an order for the customer';
  }

  async performAs(actor: Actor): Promise<void> {
    await actor.attemptsTo(StartAnOrderForTheCustomer.named(this.customer.name));
    if (this.orderedBy) await actor.attemptsTo(TypeTheOrderedBy.words(this.orderedBy));
    await actor.attemptsTo(FillTheOrderBody.for({ customer: this.customer, item: 'E2E item 1', existingCustomer: true }), SubmitTheOrder.andWaitForTheSave());
    actor.remember(MEMORY.lastOrderNumber, (await actor.asks(TextOf.first(OrderSheetLocators.savedDoNumber))).trim());
  }
}
