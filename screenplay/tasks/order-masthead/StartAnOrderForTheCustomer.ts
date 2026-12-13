/**
 * @fileoverview Open a new order on a wide window and pick a customer that already exists in Billed To.
 * @module tasks/order-masthead/StartAnOrderForTheCustomer
 */
import type { Actor } from '../../core/Actor';
import type { Task } from '../../core/Task';
import { OpenTheApp } from '../navigation/OpenTheApp';
import { OpenTheOrdersList } from '../navigation/OpenTheOrdersList';
import { PickACustomer } from '../customers/PickACustomer';
import { StartANewOrder } from '../orders/StartANewOrder';

export class StartAnOrderForTheCustomer implements Task {
  private constructor(private readonly customerName: string) {}

  static named(customerName: string): StartAnOrderForTheCustomer {
    return new StartAnOrderForTheCustomer(customerName);
  }

  getStepName(): string {
    return 'Start a new order and pick the customer in Billed To';
  }

  async performAs(actor: Actor): Promise<void> {
    await actor.attemptsTo(OpenTheApp.now(), OpenTheOrdersList.now(), StartANewOrder.now(), PickACustomer.named(this.customerName));
  }
}
