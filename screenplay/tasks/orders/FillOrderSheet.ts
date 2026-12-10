/**
 * @fileoverview FillOrderSheet: task, fill the new order sheet: who is billed, the delivery
 * address "same as billed", and the first line.
 * @module tasks/orders/FillOrderSheet
 * @category Tasks
 */
import type { Actor } from '../../core/Actor';
import type { Task } from '../../core/Task';
import { Click } from '../../interactions/Click';
import { Fill } from '../../interactions/Fill';
import type { NewOrder } from '../../support/data/customers';
import { OrderSheetLocators as Sheet } from '../../ui/locators/order-sheet';

export class FillOrderSheet implements Task {
  private constructor(private readonly order: NewOrder) {}

  static with(order: NewOrder): FillOrderSheet {
    return new FillOrderSheet(order);
  }

  getStepName(): string {
    return 'Fill the new order sheet';
  }

  async performAs(actor: Actor): Promise<void> {
    const { customer, item, quantity = 1, unitPrice = 10 } = this.order;
    await actor.attemptsTo(
      Fill.field(Sheet.billedName, 'the billed name').with(customer.name),
      Fill.field(Sheet.billedPhone, 'the billed phone').with(customer.phone),
      Click.on(Sheet.deliverySameAsBilled, 'Same as Billed To'),
      Fill.field(Sheet.deliveryAddress, 'the delivery address').with(customer.address),
      Fill.field(Sheet.lineDescription(0), 'the first item').with(item),
      Fill.field(Sheet.lineQuantity(0), 'its quantity').with(String(quantity)),
      Fill.field(Sheet.linePrice(0), 'its price').with(String(unitPrice)),
    );
  }
}
