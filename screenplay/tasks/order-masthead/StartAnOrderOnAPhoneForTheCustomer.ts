/**
 * @fileoverview Open a new order on a phone-sized window and pick a customer that already exists in Billed To.
 * @module tasks/order-masthead/StartAnOrderOnAPhoneForTheCustomer
 */
import type { Actor } from '../../core/Actor';
import type { Task } from '../../core/Task';
import { PickACustomer } from '../customers/PickACustomer';
import { OpenANewOrderOnAPhone } from '../orders/OpenANewOrderOnAPhone';

export class StartAnOrderOnAPhoneForTheCustomer implements Task {
  private constructor(private readonly customerName: string) {}

  static named(customerName: string): StartAnOrderOnAPhoneForTheCustomer {
    return new StartAnOrderOnAPhoneForTheCustomer(customerName);
  }

  getStepName(): string {
    return 'Start a new order on a phone and pick the customer in Billed To';
  }

  async performAs(actor: Actor): Promise<void> {
    await actor.attemptsTo(OpenANewOrderOnAPhone.now(), PickACustomer.named(this.customerName));
  }
}
