/**
 * @fileoverview Open the saved order of a customer on a wide window and wait for its sheet.
 * @module tasks/order-masthead/OpenTheSavedOrder
 */
import type { Actor } from '../../core/Actor';
import type { Task } from '../../core/Task';
import { WaitFor } from '../../interactions/WaitFor';
import type { Customer } from '../../support/data/customers';
import { OrderMastheadLocators as O } from '../../ui/locators/order-masthead';
import { OpenTheApp } from '../navigation/OpenTheApp';
import { OpenTheOrdersList } from '../navigation/OpenTheOrdersList';
import { OpenAnOrder } from '../orders/OpenAnOrder';

export class OpenTheSavedOrder implements Task {
  private constructor(private readonly customer: Customer) {}

  static of(customer: Customer): OpenTheSavedOrder {
    return new OpenTheSavedOrder(customer);
  }

  getStepName(): string {
    return 'Open the saved order of the customer';
  }

  async performAs(actor: Actor): Promise<void> {
    await actor.attemptsTo(OpenTheApp.now(), OpenTheOrdersList.now(), OpenAnOrder.of(this.customer), WaitFor.shown(O.letterhead, 'the head of the paper'));
  }
}
