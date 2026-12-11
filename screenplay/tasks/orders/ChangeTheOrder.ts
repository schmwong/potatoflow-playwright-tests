/**
 * @fileoverview ChangeTheOrder: on an order sheet in edit mode, type a new delivery address and a new first item,
 * without saving the order.
 * @module tasks/orders/ChangeTheOrder
 * @category Tasks
 */
import type { Actor } from '../../core/Actor';
import type { Task } from '../../core/Task';
import { Fill } from '../../interactions/Fill';
import { OrderSheetLocators } from '../../ui/locators/order-sheet';

export interface OrderChanges {
  address: string;
  item: string;
}

export class ChangeTheOrder implements Task {
  private constructor(private readonly changes: OrderChanges) {}

  static to(changes: OrderChanges): ChangeTheOrder {
    return new ChangeTheOrder(changes);
  }

  getStepName(): string {
    return 'Type a new delivery address and a new first item on the order';
  }

  async performAs(actor: Actor): Promise<void> {
    await actor.attemptsTo(
      Fill.field(OrderSheetLocators.deliveryAddress, 'the delivery address').with(this.changes.address),
      Fill.field(OrderSheetLocators.lineDescription(0), 'the first item').with(this.changes.item),
    );
  }
}
