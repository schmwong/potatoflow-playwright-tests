/**
 * @fileoverview NoteTheCardOrder: remember the order the order cards are in (by `data-card-key`), to compare later.
 * @module tasks/orders/NoteTheCardOrder
 * @category Tasks
 */
import type { Actor } from '../../core/Actor';
import type { Task } from '../../core/Task';
import { AttributeOf } from '../../questions/common/AttributeOf';
import { MEMORY } from '../../support/memory';
import { OrdersLocators } from '../../ui/locators/orders';

export class NoteTheCardOrder implements Task {
  static now(): NoteTheCardOrder {
    return new NoteTheCardOrder();
  }

  getStepName(): string {
    return 'Note the order of the cards';
  }

  async performAs(actor: Actor): Promise<void> {
    actor.remember(MEMORY.cardOrder, await actor.asks(AttributeOf.every(OrdersLocators.cards, 'data-card-key')));
  }
}
