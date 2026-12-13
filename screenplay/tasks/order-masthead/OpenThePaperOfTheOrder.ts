/**
 * @fileoverview A viewer opens the order: the paper view, not the sheet.
 * @module tasks/order-masthead/OpenThePaperOfTheOrder
 */
import type { Actor } from '../../core/Actor';
import type { Task } from '../../core/Task';
import { WaitFor } from '../../interactions/WaitFor';
import type { Customer } from '../../support/data/customers';
import { OrderMastheadLocators as O } from '../../ui/locators/order-masthead';
import { OpenTheApp } from '../navigation/OpenTheApp';
import { OpenTheOrdersList } from '../navigation/OpenTheOrdersList';
import { OpenAnOrder } from '../orders/OpenAnOrder';

export class OpenThePaperOfTheOrder implements Task {
  private constructor(private readonly customer: Customer) {}

  static of(customer: Customer): OpenThePaperOfTheOrder {
    return new OpenThePaperOfTheOrder(customer);
  }

  getStepName(): string {
    return 'Open the order from its card and wait for the paper view';
  }

  async performAs(actor: Actor): Promise<void> {
    await actor.attemptsTo(OpenTheApp.now(), OpenTheOrdersList.now(), OpenAnOrder.of(this.customer), WaitFor.shown(O.letterhead, 'the head of the paper'));
  }
}
