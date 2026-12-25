/**
 * @fileoverview OpenTheOrderHistory: on a wide window, open the locked sheet of the order of the customer that has been billed, and
 * unfold its History ("Show the history"). The History is read as it is when it is opened, so a test that changed the order opens it
 * after the change.
 * @module tasks/orders/OpenTheOrderHistory
 * @category Tasks
 */
import type { Actor } from '../../core/Actor';
import type { Task } from '../../core/Task';
import { Click } from '../../interactions/Click';
import { WaitFor } from '../../interactions/WaitFor';
import type { Customer } from '../../support/data/customers';
import { OrderHistoryLocators } from '../../ui/locators/invoice-paper-modifiers';
import { OpenTheLockedOrderSheet } from '../papers/OpenTheLockedOrderSheet';

export class OpenTheOrderHistory implements Task {
  private constructor(private readonly customer: Customer) {}

  /** `customer` carries the name the customer has now, which is what the card of the order reads. */
  static of(customer: Customer): OpenTheOrderHistory {
    return new OpenTheOrderHistory(customer);
  }

  getStepName(): string {
    return 'Open the History of the order of the customer';
  }

  async performAs(actor: Actor): Promise<void> {
    await actor.attemptsTo(
      OpenTheLockedOrderSheet.of(this.customer),
      Click.on(OrderHistoryLocators.toggle, 'Show the history'),
      WaitFor.shown(OrderHistoryLocators.event, 'the first event of the History'),
    );
  }
}
