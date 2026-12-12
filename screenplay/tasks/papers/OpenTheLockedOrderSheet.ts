/**
 * @fileoverview OpenTheLockedOrderSheet: on a wide window, open the order of the customer that has been billed (its invoice
 * was issued) and wait for its locked sheet (`screen-order-locked`). The order's card is found by the customer's name as it is
 * now.
 * @module tasks/papers/OpenTheLockedOrderSheet
 * @category Tasks
 */
import type { Actor } from '../../core/Actor';
import type { Task } from '../../core/Task';
import { WaitFor } from '../../interactions/WaitFor';
import type { Customer } from '../../support/data/customers';
import { LockedOrderSheetLocators } from '../../ui/locators/papers';
import { OpenTheApp } from '../navigation/OpenTheApp';
import { OpenTheOrdersList } from '../navigation/OpenTheOrdersList';
import { OpenAnOrder } from '../orders/OpenAnOrder';

export class OpenTheLockedOrderSheet implements Task {
  private constructor(private readonly customer: Customer) {}

  /** `customer` carries the name the customer has now, which is what the card of the order reads. */
  static of(customer: Customer): OpenTheLockedOrderSheet {
    return new OpenTheLockedOrderSheet(customer);
  }

  getStepName(): string {
    return 'Open the locked order sheet of the customer';
  }

  async performAs(actor: Actor): Promise<void> {
    await actor.attemptsTo(
      OpenTheApp.now(),
      OpenTheOrdersList.now(),
      OpenAnOrder.of(this.customer),
      WaitFor.shown(LockedOrderSheetLocators.screen, 'the locked order sheet'),
    );
  }
}
