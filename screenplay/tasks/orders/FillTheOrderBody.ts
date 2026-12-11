/**
 * @fileoverview FillTheOrderBody: on a new order sheet, fill what is not Billed To: the delivery address ("same as billed"
 * and then the address) and the first item.
 * @module tasks/orders/FillTheOrderBody
 * @category Tasks
 */
import type { Actor } from '../../core/Actor';
import type { Task } from '../../core/Task';
import { Click } from '../../interactions/Click';
import { Fill } from '../../interactions/Fill';
import type { NewOrder } from '../../support/data/customers';
import { OrderSheetLocators as Sheet } from '../../ui/locators/order-sheet';

export class FillTheOrderBody implements Task {
  private constructor(private readonly order: NewOrder) {}

  static for(order: NewOrder): FillTheOrderBody {
    return new FillTheOrderBody(order);
  }

  getStepName(): string {
    return 'Fill the delivery address and the first item';
  }

  async performAs(actor: Actor): Promise<void> {
    const { customer, item, quantity = 1, unitPrice = 10 } = this.order;
    await actor.attemptsTo(
      Click.on(Sheet.deliverySameAsBilled, 'Same as Billed To'),
      Fill.field(Sheet.deliveryAddress, 'the delivery address').with(customer.address),
      Fill.field(Sheet.lineDescription(0), 'the first item').with(item),
      Fill.field(Sheet.lineQuantity(0), 'its quantity').with(String(quantity)),
      Fill.field(Sheet.linePrice(0), 'its price').with(String(unitPrice)),
    );
  }
}
